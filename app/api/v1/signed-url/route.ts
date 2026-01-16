import { minio } from 'lib/minio'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const objectName = searchParams.get('file')

  if (!objectName) {
    return NextResponse.json(
      { error: 'file param is required' },
      { status: 400 }
    )
  }


  const url = await minio.presignedPutObject(
    "uploads",
    objectName,
    3_000
  )

  return NextResponse.json({ url, objectName })
}
