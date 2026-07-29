import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

import { GridFSBucket, ObjectId } from "mongodb";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string; filename: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ message: "File not found." }, { status: 404 });
  }

  const connection = await connectToDatabase();
  const db = connection.connection.db;
  if (!db) {
    return NextResponse.json({ message: "File not found." }, { status: 404 });
  }

  const bucket = new GridFSBucket(db, { bucketName: "uploads" });
  const fileId = new ObjectId(id);

  const files = await bucket.find({ _id: fileId }).toArray();
  const fileInfo = files[0];
  if (!fileInfo) {
    return NextResponse.json({ message: "File not found." }, { status: 404 });
  }

  const downloadStream = bucket.openDownloadStream(fileId);
  const webStream = Readable.toWeb(
    downloadStream,
  ) as unknown as NodeReadableStream;

  const contentType =
    (fileInfo.metadata?.contentType as string | undefined) ||
    "application/octet-stream";

  return new Response(webStream as ReadableStream, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(fileInfo.length),
      "Content-Disposition": `inline; filename="${encodeURIComponent(fileInfo.filename)}"`,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
