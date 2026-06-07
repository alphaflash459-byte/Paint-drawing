import React, { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";
import { 
  Sparkles, 
  Undo2, 
  Redo2, 
  Trash2, 
  Wand2, 
  Download, 
  Volume2, 
  VolumeX, 
  Palette, 
  BookOpen, 
  Eraser, 
  Paintbrush, 
  Maximize2, 
  Info, 
  ChevronRight, 
  ChevronLeft,
  Settings,
  HelpCircle
} from "lucide-react";
import { paletteColors, templates } from "./data";

export default function App() {
  // Application States
  const [activeTool, setActiveTool] = useState<string>("bucket"); // bucket, brush, calligraphy, watercolor, crayon, eraser
  const [currentColor, setCurrentColor] = useState<string>("#ff8787");
  const [currentColorName, setCurrentColorName] = useState<string>("ផ្កាឈូកខ្ចី");
  const [currentOpacity, setCurrentOpacity] = useState<number>(1.0);
  const [brushSize, setBrushSize] = useState<number>(12);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [sidebarLeftOpen, setSidebarLeftOpen] = useState<boolean>(false);
  const [sidebarRightOpen, setSidebarRightOpen] = useState<boolean>(false);
  const [aiPrompt, setAiPrompt] = useState<string>("");
  
  // Loading & Alert overlays
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingTitle, setLoadingTitle] = useState<string>("");
  const [loadingDesc, setLoadingDesc] = useState<string>("");
  const [alertOpen, setAlertOpen] = useState<boolean>(false);
  const [alertTitle, setAlertTitle] = useState<string>("");
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertEmoji, setAlertEmoji] = useState<string>("⚠️");

  // History states for button enables
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  // Canvas References
  const colorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lineartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const interactorRef = useRef<HTMLDivElement | null>(null);

  // Audio Context Ref for synthetic sound effects
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Coordinate tracking for drawing
  const drawingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);
  const lastYRef = useRef<number>(0);

  // Undo/Redo Stacks
  const historyStackRef = useRef<{ color: ImageData; lineart: ImageData }[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Particle tracking
  const particlesRef = useRef<any[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize Canvas & load default template on mount
  useEffect(() => {
    // Canvas sizing setup
    const colorCanvas = colorCanvasRef.current;
    if (colorCanvas) {
      const colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });
      if (colorCtx) {
        colorCtx.fillStyle = "#ffffff";
        colorCtx.fillRect(0, 0, 500, 500);
      }
    }
    
    // Load first template (bunny) by default
    setTimeout(() => {
      loadTemplate(templates[0].id);
    }, 150);

    // Particles loop
    const updateParticles = () => {
      const fxCanvas = fxCanvasRef.current;
      if (!fxCanvas) return;
      const fxCtx = fxCanvas.getContext("2d");
      if (!fxCtx) return;

      fxCtx.clearRect(0, 0, 500, 500);
      
      // Update and draw
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      particlesRef.current.forEach((p) => {
        p.x += p.speedX;
        p.speedY += p.gravity;
        p.y += p.speedY;
        p.life -= p.decay;

        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, p.life);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      });

      animationFrameRef.current = requestAnimationFrame(updateParticles);
    };

    animationFrameRef.current = requestAnimationFrame(updateParticles);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Sync state buttons
  const pushHistoryState = () => {
    const colorCanvas = colorCanvasRef.current;
    const lineartCanvas = lineartCanvasRef.current;
    if (!colorCanvas || !lineartCanvas) return;

    const colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });
    const lineartCtx = lineartCanvas.getContext("2d", { willReadFrequently: true });
    if (!colorCtx || !lineartCtx) return;

    const colorData = colorCtx.getImageData(0, 0, 500, 500);
    const lineartData = lineartCtx.getImageData(0, 0, 500, 500);

    // Truncate any redo steps if we draw new strokes
    if (historyIndexRef.current < historyStackRef.current.length - 1) {
      historyStackRef.current.splice(historyIndexRef.current + 1);
    }

    historyStackRef.current.push({ color: colorData, lineart: lineartData });
    historyIndexRef.current++;

    if (historyStackRef.current.length > 30) {
      historyStackRef.current.shift();
      historyIndexRef.current--;
    }

    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyStackRef.current.length - 1);
  };

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      const state = historyStackRef.current[historyIndexRef.current];
      
      const colorCtx = colorCanvasRef.current?.getContext("2d");
      const lineartCtx = lineartCanvasRef.current?.getContext("2d");
      if (colorCtx && lineartCtx) {
        colorCtx.putImageData(state.color, 0, 0);
        lineartCtx.putImageData(state.lineart, 0, 0);
      }

      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(historyIndexRef.current < historyStackRef.current.length - 1);
      playAudioFrequency(320, 'triangle', 0.1);
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyStackRef.current.length - 1) {
      historyIndexRef.current++;
      const state = historyStackRef.current[historyIndexRef.current];

      const colorCtx = colorCanvasRef.current?.getContext("2d");
      const lineartCtx = lineartCanvasRef.current?.getContext("2d");
      if (colorCtx && lineartCtx) {
        colorCtx.putImageData(state.color, 0, 0);
        lineartCtx.putImageData(state.lineart, 0, 0);
      }

      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(historyIndexRef.current < historyStackRef.current.length - 1);
      playAudioFrequency(485, 'triangle', 0.1);
    }
  };

  // Safe Synth Sound generator using local audio context
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playAudioFrequency = (freq: number, type: OscillatorType = "sine", duration = 0.15) => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + duration);

      gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio context not allowed yet", e);
    }
  };

  const playScribbleSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(95 + Math.random() * 85, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0.012, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  };

  // Sparkles Generator
  const triggerSparkles = (x: number, y: number, colorHex: string) => {
    for (let i = 0; i < 12; i++) {
      particlesRef.current.push({
        x,
        y,
        color: colorHex,
        size: Math.random() * 6 + 3,
        speedX: (Math.random() - 0.5) * 6,
        speedY: (Math.random() - 0.5) * 6 - 2,
        gravity: 0.12,
        life: 1,
        decay: Math.random() * 0.03 + 0.02,
      });
    }
  };

  // Helper to trigger custom alerts safely
  const triggerAlert = (title: string, message: string, emoji: string = "⚠️") => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertEmoji(emoji);
    setAlertOpen(true);
  };

  // SVG Loader
  const loadTemplate = (id: string) => {
    const tmplObj = templates.find((t) => t.id === id);
    if (!tmplObj) return;

    setLoadingTitle("កំពុងរៀបចំគំនូរ...");
    setLoadingDesc("សូមរង់ចាំបន្តិច គំនូរខ្សែបន្ទាត់កំពុងត្រូវបានលាតត្រដាង!");
    setLoading(true);

    const parser = new DOMParser();
    const doc = parser.parseFromString(tmplObj.svg, "image/svg+xml");
    const svgElement = doc.querySelector("svg");
    if (!svgElement) {
      setLoading(false);
      return;
    }

    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const blobURL = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const colorCtx = colorCanvasRef.current?.getContext("2d");
      const lineartCtx = lineartCanvasRef.current?.getContext("2d");

      if (colorCtx && lineartCtx) {
        lineartCtx.clearRect(0, 0, 500, 500);
        colorCtx.fillStyle = "#ffffff";
        colorCtx.fillRect(0, 0, 500, 500);
        lineartCtx.drawImage(img, 0, 0, 500, 500);
      }

      URL.revokeObjectURL(blobURL);

      // Reset stacks
      historyStackRef.current = [];
      historyIndexRef.current = -1;
      pushHistoryState();

      setLoading(false);
      playAudioFrequency(580, "sine", 0.2);
    };

    img.onerror = () => {
      setLoading(false);
      triggerAlert("បរាជ័យ", "មិនអាចទាញយកគំនូរគំរូបានទេ។");
    };

    img.src = blobURL;
  };

  // Color picker handler
  const selectColor = (hex: string, name: string) => {
    setCurrentColor(hex);
    setCurrentColorName(name);
    if (activeTool === "eraser") {
      setActiveTool("brush");
    }
  };

  // Switch brush tools
  const switchTool = (tool: string) => {
    setActiveTool(tool);
    playAudioFrequency(420, "sine", 0.08);
  };

  // Helper RGB converters
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  };

  const hexToRgba = (hex: string, alpha: number) => {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  };

  // Optimized smart Flood Fill
  const executeFloodFill = (startX: number, startY: number, fillHex: string) => {
    const colorCanvas = colorCanvasRef.current;
    const lineartCanvas = lineartCanvasRef.current;
    if (!colorCanvas || !lineartCanvas) return;

    const colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });
    const lineartCtx = lineartCanvas.getContext("2d", { willReadFrequently: true });
    if (!colorCtx || !lineartCtx) return;

    const fillRgb = hexToRgb(fillHex);
    const width = 500;
    const height = 500;

    const colorImgData = colorCtx.getImageData(0, 0, width, height);
    const colorData = colorImgData.data;

    const lineartImgData = lineartCtx.getImageData(0, 0, width, height);
    const lineartData = lineartImgData.data;

    const startIdx = (startY * width + startX) * 4;
    const targetR = colorData[startIdx];
    const targetG = colorData[startIdx + 1];
    const targetB = colorData[startIdx + 2];

    // If target color is already filled, skip
    if (
      Math.abs(targetR - fillRgb.r) < 3 &&
      Math.abs(targetG - fillRgb.g) < 3 &&
      Math.abs(targetB - fillRgb.b) < 3
    ) {
      return;
    }

    let queueHead = 0;
    const queueX = new Int32Array(width * height);
    const queueY = new Int32Array(width * height);
    let queueTail = 0;

    queueX[queueTail] = startX;
    queueY[queueTail] = startY;
    queueTail++;

    const visited = new Uint8Array(width * height);
    visited[startY * width + startX] = 1;

    while (queueHead < queueTail) {
      const cx = queueX[queueHead];
      const cy = queueY[queueHead];
      queueHead++;

      const currentIdx = (cy * width + cx) * 4;
      colorData[currentIdx] = fillRgb.r;
      colorData[currentIdx + 1] = fillRgb.g;
      colorData[currentIdx + 2] = fillRgb.b;
      colorData[currentIdx + 3] = 255;

      const neighborsX = [cx + 1, cx - 1, cx, cx];
      const neighborsY = [cy, cy, cy + 1, cy - 1];

      for (let i = 0; i < 4; i++) {
        const nx = neighborsX[i];
        const ny = neighborsY[i];

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIdx = ny * width + nx;
          if (visited[nIdx] === 0) {
            visited[nIdx] = 1;

            const lIdx = nIdx * 4;
            const lr = lineartData[lIdx];
            const lg = lineartData[lIdx + 1];
            const lb = lineartData[lIdx + 2];
            const la = lineartData[lIdx + 3];

            const brightness = (lr + lg + lb) / 3;
            const isWall = brightness < 155 && la > 50;

            if (!isWall) {
              const cr = colorData[lIdx];
              const cg = colorData[lIdx + 1];
              const cb = colorData[lIdx + 2];

              if (
                Math.abs(cr - targetR) < 35 &&
                Math.abs(cg - targetG) < 35 &&
                Math.abs(cb - targetB) < 35
              ) {
                queueX[queueTail] = nx;
                queueY[queueTail] = ny;
                queueTail++;
              }
            }
          }
        }
      }
    }

    colorCtx.putImageData(colorImgData, 0, 0);
    pushHistoryState();
  };

  // Parse local coordinate relative to the 500x500 box bounds
  const getLocalCoords = (clientX: number, clientY: number) => {
    const interactor = interactorRef.current;
    if (!interactor) return { x: 0, y: 0 };
    const rect = interactor.getBoundingClientRect();
    const x = Math.round(((clientX - rect.left) / rect.width) * 500);
    const y = Math.round(((clientY - rect.top) / rect.height) * 500);
    return {
      x: Math.max(0, Math.min(499, x)),
      y: Math.max(0, Math.min(499, y)),
    };
  };

  // Pointer interactions
  const handlePointerDown = (clientX: number, clientY: number) => {
    const coords = getLocalCoords(clientX, clientY);
    if (activeTool === "bucket") {
      executeFloodFill(coords.x, coords.y, currentColor);
      playAudioFrequency(440 + Math.random() * 100, "sine", 0.18);
      triggerSparkles(coords.x, coords.y, currentColor);
    } else {
      drawingRef.current = true;
      lastXRef.current = coords.x;
      lastYRef.current = coords.y;
      drawStroke(coords.x, coords.y);
    }
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!drawingRef.current) return;
    const coords = getLocalCoords(clientX, clientY);
    drawStroke(coords.x, coords.y);
    lastXRef.current = coords.x;
    lastYRef.current = coords.y;
  };

  const handlePointerUp = () => {
    if (drawingRef.current) {
      drawingRef.current = false;
      pushHistoryState();
    }
  };

  // Drawing strokes selector
  const drawStroke = (x: number, y: number) => {
    const colorCanvas = colorCanvasRef.current;
    if (!colorCanvas) return;
    const colorCtx = colorCanvas.getContext("2d");
    if (!colorCtx) return;

    colorCtx.save();
    colorCtx.lineCap = "round";
    colorCtx.lineJoin = "round";

    const lastX = lastXRef.current;
    const lastY = lastYRef.current;

    if (activeTool === "eraser") {
      colorCtx.globalCompositeOperation = "source-over";
      colorCtx.strokeStyle = "#ffffff";
      colorCtx.lineWidth = brushSize;
      colorCtx.beginPath();
      colorCtx.moveTo(lastX, lastY);
      colorCtx.lineTo(x, y);
      colorCtx.stroke();
    } 
    else if (activeTool === "brush") {
      colorCtx.globalCompositeOperation = "source-over";
      colorCtx.strokeStyle = hexToRgba(currentColor, currentOpacity);
      colorCtx.lineWidth = brushSize;
      colorCtx.beginPath();
      colorCtx.moveTo(lastX, lastY);
      colorCtx.lineTo(x, y);
      colorCtx.stroke();
    } 
    else if (activeTool === "calligraphy") {
      colorCtx.globalCompositeOperation = "source-over";
      colorCtx.fillStyle = hexToRgba(currentColor, currentOpacity);
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const lerpX = lastX + (x - lastX) * (i / steps);
        const lerpY = lastY + (y - lastY) * (i / steps);
        colorCtx.beginPath();
        colorCtx.ellipse(lerpX, lerpY, brushSize / 2, brushSize / 6, Math.PI / 4, 0, Math.PI * 2);
        colorCtx.fill();
      }
    } 
    else if (activeTool === "watercolor") {
      colorCtx.globalCompositeOperation = "source-over";
      colorCtx.strokeStyle = hexToRgba(currentColor, currentOpacity * 0.15);
      colorCtx.lineWidth = brushSize;
      colorCtx.shadowBlur = brushSize / 3;
      colorCtx.shadowColor = currentColor;
      colorCtx.beginPath();
      colorCtx.moveTo(lastX, lastY);
      colorCtx.lineTo(x, y);
      colorCtx.stroke();
    } 
    else if (activeTool === "crayon") {
      colorCtx.globalCompositeOperation = "source-over";
      const density = 0.55;
      const distance = Math.hypot(x - lastX, y - lastY);
      const steps = Math.max(1, Math.round(distance / 2));

      for (let s = 0; s <= steps; s++) {
        const lerpX = lastX + (x - lastX) * (s / steps);
        const lerpY = lastY + (y - lastY) * (s / steps);

        for (let i = 0; i < brushSize * density; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * (brushSize / 2);
          const grainX = lerpX + Math.cos(angle) * radius;
          const grainY = lerpY + Math.sin(angle) * radius;

          colorCtx.fillStyle = hexToRgba(currentColor, currentOpacity * (Math.random() * 0.7 + 0.3));
          colorCtx.fillRect(grainX, grainY, 1.5, 1.5);
        }
      }
    }

    colorCtx.restore();
    playScribbleSound();
  };

  // Canvas Reset
  const handleReset = () => {
    const colorCanvas = colorCanvasRef.current;
    if (!colorCanvas) return;
    const colorCtx = colorCanvas.getContext("2d");
    if (!colorCtx) return;

    colorCtx.fillStyle = "#ffffff";
    colorCtx.fillRect(0, 0, 500, 500);
    playAudioFrequency(250, "sawtooth", 0.2);
    pushHistoryState();
  };

  // Convert to high resolution combined Canvas & export as local PDF using jsPDF
  const handleDownload = () => {
    playAudioFrequency(523, "sine", 0.1);
    setTimeout(() => playAudioFrequency(659, "sine", 0.1), 80);
    setTimeout(() => playAudioFrequency(783, "sine", 0.2), 160);

    const colorCanvas = colorCanvasRef.current;
    const lineartCanvas = lineartCanvasRef.current;
    if (!colorCanvas || !lineartCanvas) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 1000;
    exportCanvas.height = 1000;
    const exportCtx = exportCanvas.getContext("2d");
    if (!exportCtx) return;

    exportCtx.fillStyle = "#ffffff";
    exportCtx.fillRect(0, 0, 1000, 1000);
    exportCtx.drawImage(colorCanvas, 0, 0, 1000, 1000);

    exportCtx.save();
    exportCtx.globalCompositeOperation = "multiply";
    exportCtx.drawImage(lineartCanvas, 0, 0, 1000, 1000);
    exportCtx.restore();

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const imgData = exportCanvas.toDataURL("image/jpeg", 0.95);
      const width = 190;
      const height = 190;
      const x = (210 - width) / 2;
      const y = (297 - height) / 2;

      pdf.addImage(imgData, "JPEG", x, y, width, height);
      pdf.save("ស្នាដៃផាត់ពណ៌វេទមន្ត_AI.pdf");
    } catch (err) {
      console.error(err);
      triggerAlert("បរាជ័យ", "មិនអាចរក្សាទុកស្នាដៃជា PDF បានទេ។");
    }
  };

  // AI Assistant: Generate drawing outlines from user description
  const handleGenerateAI = async () => {
    const promptValue = aiPrompt.trim();
    if (!promptValue) {
      triggerAlert("ព័ត៌មានមិនគ្រប់គ្រាន់", "សូមសរសេរពិពណ៌នាអំពីអ្វីដែលអ្នកចង់ឱ្យ AI គូរជាមុនសិន!", "🤔");
      return;
    }

    setLoadingTitle("កំពុងបកប្រែគំនិតរបស់អ្នក...");
    setLoadingDesc("ទេវតា AI កំពុងបកប្រែពាក្យរបស់អ្នកទៅជាគំរូគំនូរ...");
    setLoading(true);

    try {
      const response = await fetch("/api/generate-drawing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptValue }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      if (!data.success || !data.image) {
        throw new Error("No image data returned from generator.");
      }

      setLoadingTitle("កំពុងសម្រួលកម្រិតរូបភាព...");
      setLoadingDesc("កម្មវិធីកំពុងរៀបចំប្រព័ន្ធចាក់ពណ៌ស្វ័យប្រវត្តិតាមប្លុក...");

      const aiImg = new Image();
      aiImg.onload = () => {
        const colorCtx = colorCanvasRef.current?.getContext("2d");
        const lineartCtx = lineartCanvasRef.current?.getContext("2d");
        if (colorCtx && lineartCtx) {
          lineartCtx.clearRect(0, 0, 500, 500);
          colorCtx.fillStyle = "#ffffff";
          colorCtx.fillRect(0, 0, 500, 500);
          lineartCtx.drawImage(aiImg, 0, 0, 500, 500);

          // Standardize clean threshold lines for continuous bounds
          const imgData = lineartCtx.getImageData(0, 0, 500, 500);
          const raw = imgData.data;
          for (let i = 0; i < raw.length; i += 4) {
            const brightness = (raw[i] + raw[i+1] + raw[i+2]) / 3;
            if (brightness > 205) {
              raw[i] = 255;
              raw[i+1] = 255;
              raw[i+2] = 255;
              raw[i+3] = 255;
            } else {
              raw[i] = 26;
              raw[i+1] = 26;
              raw[i+2] = 26;
              raw[i+3] = 255;
            }
          }
          lineartCtx.putImageData(imgData, 0, 0);
        }

        historyStackRef.current = [];
        historyIndexRef.current = -1;
        pushHistoryState();

        setLoading(false);
        playAudioFrequency(800, "sine", 0.25);
        setAiPrompt("");
      };

      aiImg.src = `data:image/jpeg;base64,${data.image}`;

    } catch (e: any) {
      console.error(e);
      setLoading(false);
      const errorStr = e.message || String(e);
      let errMsg = "ការបង្កើតគំនូរដោយ AI បានជួបប្រទះបញ្ហា។ សូមសាកល្បងម្ដងទៀត។";
      if (errorStr.includes("RESOURCE_EXHAUSTED") || errorStr.toLowerCase().includes("quota") || errorStr.includes("429")) {
        errMsg = "ដែនកំណត់ការប្រើប្រាស់ (Quota) របស់ AI ត្រូវបានលើស។ សូមរង់ចាំ ១ នាទី ឬលៃតម្រូវគណនីបង់ប្រាក់របស់អ្នកនៅក្នុង Google AI Studio ដើម្បីបន្តប្រើប្រាស់ដោយគ្មានដែនកំណត់។\n\n(AI Quota Exceeded. Please wait 1 minute or upgrade your Gemini API plan to continue.)";
      }
      triggerAlert("មានបញ្ហា!", errMsg, "❌");
    }
  };

  // AI Assistant: Auto Color current drawing using gemini-2.5-flash-image
  const handleAutoColorize = async () => {
    const colorCanvas = colorCanvasRef.current;
    const lineartCanvas = lineartCanvasRef.current;
    if (!colorCanvas || !lineartCanvas) return;

    // Build temporary combined snapshot to assist Gemini
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 500;
    tempCanvas.height = 500;
    const tempCtx = tempCanvas.getContext("2d");
    if (!tempCtx) return;

    tempCtx.fillStyle = "#ffffff";
    tempCtx.fillRect(0, 0, 500, 500);
    tempCtx.drawImage(colorCanvas, 0, 0);
    tempCtx.save();
    tempCtx.globalCompositeOperation = "multiply";
    tempCtx.drawImage(lineartCanvas, 0, 0);
    tempCtx.restore();

    const base64Bytes = tempCanvas.toDataURL("image/png").split(",")[1];

    setLoadingTitle("AI កំពុងផាត់ពណ៌...");
    setLoadingDesc("ទេវតា AI កំពុងជ្រើសរើសពណ៌ដ៏ស្រស់ស្អាតសម្រាប់គំនូរនេះ...");
    setLoading(true);

    try {
      const response = await fetch("/api/colorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Bytes }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      if (!data.success || !data.image) {
        throw new Error("No image data received.");
      }

      const aiColoredImg = new Image();
      aiColoredImg.onload = () => {
        const colorCtx = colorCanvas.getContext("2d");
        if (colorCtx) {
          colorCtx.clearRect(0, 0, 500, 500);
          colorCtx.drawImage(aiColoredImg, 0, 0, 500, 500);
        }
        pushHistoryState();
        setLoading(false);
        playAudioFrequency(800, "sine", 0.25);
      };

      aiColoredImg.src = `data:image/png;base64,${data.image}`;

    } catch (e: any) {
      console.error(e);
      setLoading(false);
      const errorStr = e.message || String(e);
      let errMsg = "ការផាត់ពណ៌ដោយ AI មិនជោគជ័យទេ។ សូមសាកល្បងម្ដងទៀត។";
      if (errorStr.includes("RESOURCE_EXHAUSTED") || errorStr.toLowerCase().includes("quota") || errorStr.includes("429")) {
        errMsg = "ដែនកំណត់ការប្រើប្រាស់ (Quota) របស់ AI ត្រូវបានលើស។ សូមរង់ចាំ ១ នាទី ឬលៃតម្រូវគណនីបង់ប្រាក់របស់អ្នកនៅក្នុង Google AI Studio ដើម្បីបន្តប្រើប្រាស់ដោយគ្មានដែនកំណត់។\n\n(AI Quota Exceeded. Please wait 1 minute or upgrade your Gemini API plan to continue.)";
      }
      triggerAlert("មានបញ្ហា!", errMsg, "❌");
    }
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between p-4 relative font-sans overflow-hidden">
      
      {/* ❶ Splash/Header Search box */}
      <header className="w-full max-w-2xl mx-auto z-10">
        <div className="glass-panel p-3 rounded-2xl flex flex-col md:flex-row items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl animate-pulse">🪄</span>
            <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-3 py-1.5 rounded-full shadow-sm">
              AI Art Pro Engine
            </span>
          </div>

          <div className="w-full relative flex items-center">
            <input 
              type="text" 
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="w-full pl-4 pr-24 py-2.5 text-xs border border-slate-700/80 rounded-xl focus:border-emerald-500 focus:outline-none focus:ring-0 font-medium text-slate-200 bg-slate-900/60 placeholder:text-slate-500" 
              placeholder="ពិពណ៌នារូបដែលចង់ឱ្យ AI គូរ (ឧ៖ កូននាគរាជនៅលើពពក...) / Describe for AI to draft..."
              onKeyDown={(e) => {
                if (e.key === "Enter") handleGenerateAI();
              }}
            />
            <button 
              onClick={handleGenerateAI}
              className="absolute right-1 top-1 bottom-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-[11px] px-4 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 fill-white" />
              <span>បង្កើតរូប</span>
            </button>
          </div>
        </div>
      </header>

      {/* ❷ Center Canvas viewport */}
      <main className="flex-grow flex items-center justify-center my-4 z-0">
        <div className="w-full max-w-[70vmin] md:max-w-[75vmin] aspect-square flex flex-col items-center justify-center transition-all duration-300">
          <div 
            id="canvas-container"
            className="relative w-full h-full bg-white border-[10px] border-slate-800 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden select-none"
          >
            {/* Color fill layer */}
            <canvas 
              ref={colorCanvasRef} 
              width={500} 
              height={500} 
              className="absolute inset-0 w-full h-full"
            />

            {/* Lineart layer overlay (using mix-blend-multiply mode so outlines rest on top) */}
            <canvas 
              ref={lineartCanvasRef} 
              width={500} 
              height={500} 
              className="absolute inset-0 w-full h-full pointer-events-none mix-blend-multiply" 
            />

            {/* Particle splash FX layer */}
            <canvas 
              ref={fxCanvasRef} 
              width={500} 
              height={500} 
              className="absolute inset-0 w-full h-full pointer-events-none" 
            />

            {/* Drag & Paint interaction controller */}
            <div 
              ref={interactorRef}
              className="absolute inset-0 w-full h-full cursor-crosshair z-10"
              onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
              onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={(e) => {
                e.preventDefault();
                const touch = e.touches[0];
                handlePointerDown(touch.clientX, touch.clientY);
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                const touch = e.touches[0];
                handlePointerMove(touch.clientX, touch.clientY);
              }}
              onTouchEnd={handlePointerUp}
            />

            {/* LOADING OVERLAY SCREEN */}
            {loading && (
              <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center gap-4 z-30 animate-fade-in">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-slate-800 border-t-emerald-500 rounded-full animate-spin" />
                  <span className="text-4xl animate-bounce">✨</span>
                </div>
                <div className="text-center px-6">
                  <h3 className="text-md font-black text-emerald-400">{loadingTitle}</h3>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{loadingDesc}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ❸ Floating Control bar dock at the bottom */}
      <footer className="w-full max-w-lg mx-auto z-10">
        <div className="glass-panel py-2.5 px-4 rounded-2xl flex items-center justify-between gap-1 shadow-lg">
          
          <div className="flex items-center gap-1.5 shrink-0">
            <button 
              disabled={!canUndo}
              onClick={handleUndo}
              title="ថយក្រោយ"
              className={`p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 shadow-sm transition-all active:scale-90 text-sm ${!canUndo ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button 
              disabled={!canRedo}
              onClick={handleRedo}
              title="ទៅមុខវិញ"
              className={`p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 shadow-sm transition-all active:scale-90 text-sm ${!canRedo ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <div className="h-6 w-[1.5px] bg-slate-700 shrink-0" />

          <button 
            onClick={handleReset}
            className="py-2 px-3 bg-red-950/80 hover:bg-red-900/90 text-red-300 rounded-xl border border-red-900/50 shadow-sm transition-all active:scale-90 text-xs font-bold shrink-0 flex items-center gap-1"
            title="សម្អាតពណ៌"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>លុបក្ដារ</span>
          </button>

          <div className="h-6 w-[1.5px] bg-slate-700 shrink-0" />

          <button 
            onClick={handleAutoColorize}
            className="py-2 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl shadow-md transition-all active:scale-95 text-xs font-bold shrink-0 flex items-center gap-1"
            title="ឱ្យ AI ជួយផាត់ពណ៌ដោយស្វ័យប្រវត្តិ"
          >
            <Wand2 className="w-3.5 h-3.5 fill-white" />
            <span>AI ផាត់ពណ៌</span>
          </button>

          <div className="h-6 w-[1.5px] bg-slate-700 shrink-0" />

          <button 
            onClick={handleDownload}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-xs py-2 px-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>រក្សាទុក PDF</span>
          </button>

        </div>
      </footer>

      {/* ==================== Side control drawers & Open controllers ==================== */}

      {/* Button floating Left for Brush studio opening */}
      <button 
        onClick={() => {
          setSidebarLeftOpen(!sidebarLeftOpen);
          setSidebarRightOpen(false);
          playAudioFrequency(500, "sine", 0.1);
        }}
        className="fixed left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white flex items-center justify-center shadow-lg active:scale-90 transition-all text-xl" 
        title="ក្ដារពណ៌ & ឧបករណ៍"
      >
        <Palette className="w-5 h-5" />
      </button>

      {/* Left Drawer component */}
      <aside 
        className={`fixed left-0 top-0 bottom-0 z-30 w-80 glass-panel p-5 rounded-r-3xl drawer-transition flex flex-col gap-5 justify-between ${sidebarLeftOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col gap-4 overflow-y-auto pr-1 custom-scroll">
          {/* Headline */}
          <div className="flex justify-between items-center border-b pb-2 border-slate-800">
            <h2 className="text-sm font-black text-emerald-400 flex items-center gap-1.5">
              <Paintbrush className="w-4 h-4" />
              <span>ឧបករណ៍ & ជក់ Pro / Brushes</span>
            </h2>
            <button 
              onClick={() => {
                setSidebarLeftOpen(false);
                playAudioFrequency(400, "sine", 0.1);
              }}
              className="text-slate-400 hover:text-slate-200 text-lg transition-transform hover:scale-110"
            >
              ✕
            </button>
          </div>

          {/* Core styling options for Tools */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 mb-1.5 block">ប្រភេទជក់ ឬឧបករណ៍ / Brush Style:</label>
            <div className="grid grid-cols-3 gap-1">
              <button 
                onClick={() => switchTool("bucket")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "bucket" ? "active-tool" : ""}`}
                title="ចាក់ពណ៌"
              >
                <span className="text-lg">🪣</span>
                <span>ចាក់ពណ៌ (Fill)</span>
              </button>
              <button 
                onClick={() => switchTool("brush")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "brush" ? "active-tool" : ""}`}
                title="ជក់ប៊ិច"
              >
                <span className="text-lg">🖊️</span>
                <span>ជក់ប៊ិច (Marker)</span>
              </button>
              <button 
                onClick={() => switchTool("calligraphy")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "calligraphy" ? "active-tool" : ""}`}
                title="ក្បាលផ្អៀង"
              >
                <span className="text-lg">✒️</span>
                <span>ផ្អៀង (Callig.)</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1 mt-1.5">
              <button 
                onClick={() => switchTool("watercolor")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "watercolor" ? "active-tool" : ""}`}
                title="ថ្នាំទឹក"
              >
                <span className="text-lg">💧</span>
                <span>ថ្នាំទឹក (Water)</span>
              </button>
              <button 
                onClick={() => switchTool("crayon")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "crayon" ? "active-tool" : ""}`}
                title="ក្រមួន"
              >
                <span className="text-lg">🖍️</span>
                <span>ក្រមួន (Crayon)</span>
              </button>
              <button 
                onClick={() => switchTool("eraser")}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 font-extrabold transition-all text-[10px] gap-1 ${activeTool === "eraser" ? "active-tool" : ""}`}
                title="ជ័រលុប"
              >
                <span className="text-lg">🧽</span>
                <span>ជ័រលុប (Eraser)</span>
              </button>
            </div>
          </div>

          {/* Brush configurations */}
          <div className={`transition-all bg-slate-900/50 p-3 rounded-xl border border-slate-800/80 ${activeTool === 'bucket' ? 'opacity-40 pointer-events-none' : ''}`}>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] font-bold text-slate-300">ទំហំក្បាលជក់ / Size:</label>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                {brushSize}px
              </span>
            </div>
            <input 
              type="range" 
              min="3" 
              max="50" 
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
            />
          </div>

          {/* Opacity slider */}
          <div className={`transition-all bg-slate-900/50 p-3 rounded-xl border border-slate-800/80 ${activeTool === 'bucket' ? 'opacity-40 pointer-events-none' : ''}`}>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] font-bold text-slate-300">កម្រិតច្បាស់ / Opacity:</label>
              <span className="text-[10px] bg-blue-950 text-blue-400 border border-blue-800 font-extrabold px-2 py-0.5 rounded-full">
                {Math.round(currentOpacity * 100)}%
              </span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={Math.round(currentOpacity * 100)}
              onChange={(e) => setCurrentOpacity(parseInt(e.target.value) / 100)}
              className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500" 
            />
          </div>

          {/* Palette of colors */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] font-bold text-slate-400">ជ្រើសរើសពណ៌ / Select Color:</label>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 border border-emerald-800/50 px-2.5 py-0.5 rounded-full">
                {currentColorName}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {paletteColors.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    selectColor(color.hex, color.name);
                    playAudioFrequency(550, "sine", 0.12);
                  }}
                  className={`w-full aspect-square rounded-xl border-2 border-slate-700 cursor-pointer shadow-sm active:scale-90 transition-all ${currentColor === color.hex ? "active-color" : ""}`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Freeform Color picker */}
          <div className="bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/85 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400">ពណ៌ផ្ទាល់ខ្លួន / Custom:</span>
            <div className="flex items-center gap-1.5">
              <input 
                type="color" 
                value={currentColor}
                onChange={(e) => selectColor(e.target.value, "ពណ៌ផ្ទាល់ខ្លួន")}
                className="w-8 h-8 border border-slate-700 rounded-lg cursor-pointer bg-transparent" 
              />
              <span className="text-[10px] text-slate-400 font-mono font-black">
                {currentColor.toUpperCase()}
              </span>
            </div>
          </div>

        </div>

        {/* Audio state toggle */}
        <div className="flex items-center justify-between border-t border-slate-800/90 pt-3">
          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            <span>សំឡេងកំប្លែងៗ / Audio FX</span>
          </span>
          <button 
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playAudioFrequency(600, "sine", 0.1);
            }}
            className={`font-black text-[9px] py-1.5 px-3.5 rounded-lg transition-all active:scale-95 shadow-sm ${soundEnabled ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-slate-700 text-slate-400'}`}
          >
            {soundEnabled ? "បើកសំឡេង" : "បិទសំឡេង"}
          </button>
        </div>
      </aside>

      {/* Button floating Right for template library opening */}
      <button 
        onClick={() => {
          setSidebarRightOpen(!sidebarRightOpen);
          setSidebarLeftOpen(false);
          playAudioFrequency(500, "sine", 0.1);
        }}
        className="fixed right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white flex items-center justify-center shadow-lg active:scale-90 transition-all text-xl" 
        title="បណ្ណាល័យគំនូរ"
      >
        <BookOpen className="w-5 h-5" />
      </button>

      {/* Right Drawer component */}
      <aside 
        className={`fixed right-0 top-0 bottom-0 z-30 w-80 glass-panel p-5 rounded-l-3xl drawer-transition flex flex-col gap-4 ${sidebarRightOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-center border-b pb-2 border-slate-800">
          <h2 className="text-sm font-black text-teal-400 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>បណ្ណាល័យរូបភាព Pro / Library</span>
          </h2>
          <button 
            onClick={() => {
              setSidebarRightOpen(false);
              playAudioFrequency(400, "sine", 0.1);
            }}
            className="text-slate-400 hover:text-slate-200 text-lg transition-transform hover:scale-110"
          >
            ✕
          </button>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
          ជ្រើសរើសរូបភាពគំរូ Pro ណាមួយខាងក្រោមដើម្បីផាត់ពណ៌៖ / Choose a kid-friendly outline template to paint:
        </p>

        {/* Templates Grid listing */}
        <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-1 flex-grow custom-scroll">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                loadTemplate(t.id);
                setSidebarRightOpen(false);
              }}
              className="bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800/90 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1.5 transition-all active:scale-95 shadow-sm group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{t.icon}</span>
              <span className="text-[9px] font-bold text-slate-300 leading-snug">{t.name}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* ==================== Customized Alert dialogue modal ==================== */}
      {alertOpen && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl border border-slate-700 max-w-sm w-full p-6 text-center shadow-2xl scale-95 transition-all animate-fade-in">
            <span className="text-5xl block animate-bounce">{alertEmoji}</span>
            <h3 className="text-md font-black text-slate-200 mt-3">{alertTitle}</h3>
            <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed">{alertMessage}</p>
            <button 
              onClick={() => {
                setAlertOpen(false);
                playAudioFrequency(400, "sine", 0.08);
              }}
              className="mt-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs py-2.5 px-8 rounded-xl shadow-md transition-all active:scale-95"
            >
              យល់ព្រម / Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
