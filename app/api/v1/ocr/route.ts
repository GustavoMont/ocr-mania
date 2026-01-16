import { minio } from "lib/minio";
import { NextRequest, NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";
import { pdf } from "pdf-to-img";

export async function POST(req: NextRequest) {
  try {
    const { objectKey } = await req.json();

    if (!objectKey) {
      return NextResponse.json(
        { message: "objectKey é obrigatório" },
        { status: 400 }
      );
    }

    const stream = await minio.getObject("uploads", objectKey);

    const chunks: Buffer[] = [];

    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    console.time("concat buffer");
    const data = Buffer.concat(chunks);
    console.timeEnd("concat buffer");

    // if (!res.ok) {
    //   throw new Error("Falha ao baixar o PDF");
    // }

    // const data = await res.arrayBuffer(); // 🔥 mesmo ponto crítico

    // const pdfParse = new PDFParse({
    //   data,
    // });

    console.log("chegou aqui");
    
    console.time("get image");
    // const images = await pdfParse.getImage()
    const images = await pdf(data, { scale: 0.5 });
    console.timeEnd("get image");
    
    
    const worker = await createWorker("por");
    const results = [];
    
    // const { total } = await pdfParse.getInfo({imageBuffer: false, imageDataUrl: false})
    console.time("recognize");
    // await processWithLimit(images.pages, 4, async (page) => {
    //   console.count("rodou");

    //   for (const image of page.images) {
    //     const buffer = Buffer.from(image.data.buffer);
    //     const result = await worker.recognize(buffer);
    //     results.push(result);
    //   }
    // });
    // for (let index = 0; index < total; index++) {
    //   process.stdout.write(`lendo página ${index+1}/${total}\n`)
    //   // const image = await images.getPage(index + 1);
    //   const { pages: [{data}] } = await pdfParse.getScreenshot({
    //     imageDataUrl: false, partial: [index+1], scale: 0.75
    //   })
    //   const image = Buffer.from(data);
    //   const { data: { text} } = await worker.recognize(image)
    //   results.push(text)
      
    // }
    // await pdfParse.destroy();
    for await (const image of images) {
      const { data: { text} } = await worker.recognize(image)
      results.push(text)
    }
    console.timeEnd("recognize");



    await worker.terminate();

    return NextResponse.json({ results }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: true }, { status: 500 });
  }
}

async function processWithLimit<T>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<void>
) {
  const executing = [];

  for (const item of items) {
    const p = fn(item);
    executing.push(p);

    if (executing.length >= limit) {
      await Promise.race(executing);
      executing.splice(
        executing.findIndex((e) => e === p),
        1
      );
    }
  }

  await Promise.all(executing);
}
