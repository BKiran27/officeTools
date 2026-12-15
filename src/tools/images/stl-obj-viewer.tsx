"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { ResetButton } from "@/components/ui/action-buttons";

interface Tri {
  verts: [number, number, number][];
}

function parseAsciiOrBinaryStl(buf: ArrayBuffer): Tri[] {
  const view = new DataView(buf);
  const tris: Tri[] = [];
  if (buf.byteLength >= 84) {
    const triCount = view.getUint32(80, true);
    if (84 + triCount * 50 === buf.byteLength) {
      let off = 84;
      for (let i = 0; i < triCount; i++) {
        off += 12; // skip normal
        const v1: [number, number, number] = [view.getFloat32(off, true), view.getFloat32(off + 4, true), view.getFloat32(off + 8, true)];
        const v2: [number, number, number] = [view.getFloat32(off + 12, true), view.getFloat32(off + 16, true), view.getFloat32(off + 20, true)];
        const v3: [number, number, number] = [view.getFloat32(off + 24, true), view.getFloat32(off + 28, true), view.getFloat32(off + 32, true)];
        tris.push({ verts: [v1, v2, v3] });
        off += 38;
      }
      return tris;
    }
  }

  const text = new TextDecoder().decode(buf);
  const lines = text.split(/\r?\n/);
  let current: [number, number, number][] = [];
  for (const line of lines) {
    const m = line.trim().match(/^vertex\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)/i);
    if (m) {
      current.push([parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])]);
      if (current.length === 3) {
        tris.push({ verts: [current[0], current[1], current[2]] });
        current = [];
      }
    }
  }
  return tris;
}

function parseObj(text: string): Tri[] {
  const verts: [number, number, number][] = [];
  const tris: Tri[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("v ")) {
      const [, x, y, z] = line.split(/\s+/);
      verts.push([parseFloat(x) || 0, parseFloat(y) || 0, parseFloat(z) || 0]);
    } else if (line.startsWith("f ")) {
      const idx = line
        .slice(2)
        .trim()
        .split(/\s+/)
        .map((tok) => parseInt(tok.split("/")[0], 10) - 1);
      for (let i = 1; i + 1 < idx.length; i++) {
        const a = verts[idx[0]];
        const b = verts[idx[i]];
        const c = verts[idx[i + 1]];
        if (a && b && c) tris.push({ verts: [a, b, c] });
      }
    }
  }
  return tris;
}

function createSampleCube(): Tri[] {
  const p: [number, number, number][] = [
    [-15, -15, -15], [15, -15, -15], [15, 15, -15], [-15, 15, -15],
    [-15, -15, 15], [15, -15, 15], [15, 15, 15], [-15, 15, 15],
  ];
  const faces = [
    [0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7],
    [0, 1, 5], [0, 5, 4], [2, 3, 7], [2, 7, 6],
    [1, 2, 6], [1, 6, 5], [0, 3, 7], [0, 7, 4],
  ];
  return faces.map(([a, b, c]) => ({ verts: [p[a], p[b], p[c]] }));
}

export default function StlObjViewerTool() {
  const [fileName, setFileName] = useState<string>("Sample Cube (30×30×30 mm)");
  const [tris, setTris] = useState<Tri[]>(() => createSampleCube());
  const [rot, setRot] = useState({ rx: 0.45, ry: 0.65 });
  const [dims, setDims] = useState({ x: 30, y: 30, z: 30 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

  const computeStats = (list: Tri[]) => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    list.forEach((t) =>
      t.verts.forEach(([x, y, z]) => {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      })
    );
    return {
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      cz: (minZ + maxZ) / 2,
      dx: Math.max(0.01, maxX - minX),
      dy: Math.max(0.01, maxY - minY),
      dz: Math.max(0.01, maxZ - minZ),
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || tris.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const st = computeStats(tris);
    const maxDim = Math.max(st.dx, st.dy, st.dz);
    const scale = (Math.min(w, h) * 0.56) / maxDim;
    const cosX = Math.cos(rot.rx), sinX = Math.sin(rot.rx);
    const cosY = Math.cos(rot.ry), sinY = Math.sin(rot.ry);

    const project = ([vx, vy, vz]: [number, number, number]) => {
      const x0 = vx - st.cx;
      const y0 = vy - st.cy;
      const z0 = vz - st.cz;
      const x1 = x0 * cosY + z0 * sinY;
      const z1 = -x0 * sinY + z0 * cosY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;
      return { x: w / 2 + x1 * scale, y: h / 2 - y2 * scale, z: z2 };
    };

    const stride = tris.length > 8000 ? Math.ceil(tris.length / 8000) : 1;
    const projected: { pts: { x: number; y: number; z: number }[]; depth: number }[] = [];
    for (let i = 0; i < tris.length; i += stride) {
      const pts = tris[i].verts.map(project);
      projected.push({ pts, depth: (pts[0].z + pts[1].z + pts[2].z) / 3 });
    }
    projected.sort((a, b) => a.depth - b.depth);

    ctx.strokeStyle = "#14b8a6";
    ctx.fillStyle = "rgba(15, 118, 110, 0.22)";
    ctx.lineWidth = 0.8;

    for (const face of projected) {
      ctx.beginPath();
      ctx.moveTo(face.pts[0].x, face.pts[0].y);
      ctx.lineTo(face.pts[1].x, face.pts[1].y);
      ctx.lineTo(face.pts[2].x, face.pts[2].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }, [tris, rot]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    const ext = f.name.split(".").pop()?.toLowerCase();
    const parsed =
      ext === "obj" ? parseObj(await f.text()) : parseAsciiOrBinaryStl(await f.arrayBuffer());
    if (parsed.length === 0) return;
    const st = computeStats(parsed);
    setFileName(f.name);
    setTris(parsed);
    setDims({ x: Number(st.dx.toFixed(2)), y: Number(st.dy.toFixed(2)), z: Number(st.dz.toFixed(2)) });
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="3D Model (.STL / .OBJ)"
        subtitle="Drag canvas to orbit · Zero server upload"
        actions={
          <ResetButton
            label="Sample Cube"
            onReset={() => {
              setFileName("Sample Cube (30×30×30 mm)");
              setTris(createSampleCube());
              setDims({ x: 30, y: 30, z: 30 });
            }}
          />
        }
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".stl,.obj"
            onFilesSelected={handleFile}
            label="Drop an .STL or .OBJ 3D model here"
          />

          <div className="rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{fileName}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-zinc-600 dark:text-zinc-400">
              <span>Triangles: {tris.length.toLocaleString()}</span>
              <span>Bounding X: {dims.x}</span>
              <span>Bounding Y: {dims.y}</span>
              <span>Bounding Z: {dims.z}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setRot({ rx: 0.45, ry: 0.65 })}>
              Isometric View
            </Button>
            <Button size="sm" variant="outline" onClick={() => setRot({ rx: 0, ry: 0 })}>
              Front View
            </Button>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Interactive 3D Viewport" subtitle="Drag to rotate">
        <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-950 p-3 dark:border-zinc-800">
          <canvas
            ref={canvasRef}
            width={480}
            height={360}
            onPointerDown={(e) => {
              dragRef.current = { x: e.clientX, y: e.clientY, rx: rot.rx, ry: rot.ry };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const dx = e.clientX - dragRef.current.x;
              const dy = e.clientY - dragRef.current.y;
              setRot({
                rx: dragRef.current.rx + dy * 0.01,
                ry: dragRef.current.ry + dx * 0.01,
              });
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            className="max-w-full cursor-grab touch-none active:cursor-grabbing"
          />
        </div>
        {tris.length === 0 && (
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Box className="h-4 w-4" />
            <span>Drop an STL or OBJ file to inspect geometry.</span>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
