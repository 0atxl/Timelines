import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENT_MB } from "../domain/attachments";

export const MAX_PDF_PAGES = 20;
export const MAX_EXTRACTED_CHARACTERS = 24_000;

type AttachmentFile = {
  name: string;
  type: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
};

export type ExtractedAttachment = {
  name: string;
  kind: "text" | "pdf";
  text: string;
  pageCount?: number;
};

export class AttachmentError extends Error {
  readonly status: 400 | 413 | 422 | 503;

  constructor(message: string, status: 400 | 413 | 422 | 503 = 400) {
    super(message);
    this.name = "AttachmentError";
    this.status = status;
  }
}

function extensionOf(name: string) {
  return name.trim().toLowerCase().split(".").pop() ?? "";
}

function normalizeExtractedText(text: string) {
  const normalized = text.replace(/\u0000/g, "").replace(/\r\n?/g, "\n").trim();

  if (!normalized) {
    throw new AttachmentError(
      "The attachment did not contain readable text. Image-only PDFs are not supported yet.",
      422,
    );
  }

  if (normalized.length > MAX_EXTRACTED_CHARACTERS) {
    throw new AttachmentError(
      `The attachment contains more than ${MAX_EXTRACTED_CHARACTERS.toLocaleString()} characters.`,
      413,
    );
  }

  return normalized;
}

async function extractTextFile(file: AttachmentFile, bytes: Uint8Array) {
  let text: string;

  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new AttachmentError("The text attachment is not valid UTF-8.", 422);
  }

  return {
    name: file.name,
    kind: "text" as const,
    text: normalizeExtractedText(text),
  };
}

async function extractPdfFile(file: AttachmentFile, bytes: Uint8Array) {
  if (new TextDecoder("latin1").decode(bytes.subarray(0, 5)) !== "%PDF-") {
    throw new AttachmentError("The PDF file signature could not be verified.", 422);
  }

  // Keep the native PDF runtime out of text generation and revision requests.
  const { PDFParse } = await import("pdf-parse").catch(() => {
    throw new AttachmentError(
      "The PDF reader is unavailable. Paste the text or upload a text file instead.",
      503,
    );
  });
  const parser = new PDFParse({ data: bytes });

  try {
    const info = await parser.getInfo();
    if (info.total > MAX_PDF_PAGES) {
      throw new AttachmentError(
        `The PDF has ${info.total} pages. Upload ${MAX_PDF_PAGES} pages or fewer.`,
        413,
      );
    }

    const result = await parser.getText({
      first: MAX_PDF_PAGES,
      pageJoiner: "\n\n--- Page page_number of total_number ---\n\n",
    });

    return {
      name: file.name,
      kind: "pdf" as const,
      pageCount: info.total,
      // Page labels in result.text exist even when no page contains text.
      text: normalizeExtractedText(
        result.pages.some((page) => page.text.trim()) ? result.text : "",
      ),
    };
  } catch (error) {
    if (error instanceof AttachmentError) {
      throw error;
    }

    throw new AttachmentError(
      "The PDF could not be read. Use a text-based, unencrypted PDF.",
      422,
    );
  } finally {
    await parser.destroy().catch(() => undefined);
  }
}

export async function extractAttachmentText(file: AttachmentFile): Promise<ExtractedAttachment> {
  if (!file.name.trim()) {
    throw new AttachmentError("The attachment needs a filename.");
  }

  if (file.size <= 0) {
    throw new AttachmentError("The attachment is empty.");
  }

  if (file.size > MAX_ATTACHMENT_BYTES) {
    throw new AttachmentError(
      `Attachments must be ${MAX_ATTACHMENT_MB} MB or smaller.`,
      413,
    );
  }

  const extension = extensionOf(file.name);
  const isPdf = extension === "pdf" || file.type === "application/pdf";
  const isText =
    ["md", "markdown", "txt"].includes(extension) ||
    file.type === "text/plain" ||
    file.type === "text/markdown";

  if (!isPdf && !isText) {
    throw new AttachmentError("Attach a .txt, .md, .markdown, or text-based .pdf file.");
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    throw new AttachmentError("The attachment could not be read.", 422);
  }

  if (bytes.byteLength > MAX_ATTACHMENT_BYTES) {
    throw new AttachmentError(
      `Attachments must be ${MAX_ATTACHMENT_MB} MB or smaller.`,
      413,
    );
  }

  return isPdf ? extractPdfFile(file, bytes) : extractTextFile(file, bytes);
}
