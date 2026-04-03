import { NextRequest, NextResponse } from "next/server";

async function fetchFileContent(repo: string, path: string): Promise<{ content: string; isBase64: boolean } | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "GitHub-Builder-App",
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { content: data.content || "", isBase64: data.encoding === "base64" };
  } catch {
    return null;
  }
}

async function fetchAllFiles(repo: string, paths: string[]): Promise<Map<string, string>> {
  const fileContents = new Map<string, string>();
  
  for (const path of paths) {
    const result = await fetchFileContent(repo, path);
    if (result) {
      const content = result.isBase64 
        ? Buffer.from(result.content, "base64").toString("utf-8")
        : result.content;
      fileContents.set(path, content);
    }
  }
  
  return fileContents;
}

export async function POST(request: NextRequest) {
  try {
    const { repo, files } = await request.json();
    
    if (!repo || !files || files.length === 0) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const fileContents = await fetchAllFiles(repo, files);
    
    const JSZip = require("jszip");
    const zip = new JSZip();

    for (const [path, content] of fileContents) {
      zip.file(path, content);
    }

    const zipBuffer = await zip.generateAsync({ type: "arraybuffer" });
    
    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${repo.split("/")[1]}-project.zip"`,
      },
    });
  } catch (error) {
    console.error("Build error:", error);
    return NextResponse.json({ error: "Failed to build project" }, { status: 500 });
  }
}