declare module "pdf-parse-fixed" {
  interface PDFData {
    numpages: number;
    numrender: number;
    info: any;
    metadata: any;
    version: string;
    text: string;
  }

  function pdfParse(
    dataBuffer: Buffer | Uint8Array | ArrayBuffer,
    options?: Record<string, any>,
  ): Promise<PDFData>;

  export default pdfParse;
}
