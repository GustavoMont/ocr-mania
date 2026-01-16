import { Client } from 'minio'


export const minio = new Client({
  endPoint: '172.20.0.3',
  port: 9000,
  useSSL: false,
  accessKey: 'minioadmin',
  secretKey: 'minioadmin',
  pathStyle: true, // 👈 MUITO IMPORTANTE
})
