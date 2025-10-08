"use client";

import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("brush");
  const [brushSize, setBrushSize] = useState(5);
  const [color, setColor] = useState("#000000");
  const canvasRef = useRef(null);
  const contextRef = useRef(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size
    const resizeCanvas = () => {
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Set up drawing context
    const context = canvas.getContext("2d");
    context.lineCap = "round";
    context.strokeStyle = color;
    context.lineWidth = brushSize;
    contextRef.current = context;

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  // Update context when color, brush size, or tool changes
  useEffect(() => {
    if (contextRef.current) {
      if (tool === "eraser") {
        contextRef.current.globalCompositeOperation = 'destination-out';
      } else {
        contextRef.current.globalCompositeOperation = 'source-over';
        contextRef.current.strokeStyle = color;
      }
      contextRef.current.lineWidth = brushSize;
    }
  }, [color, brushSize, tool]);

  const startDrawing = ({ nativeEvent }) => {
    const { offsetX, offsetY } = nativeEvent;
    if (contextRef.current) {
      contextRef.current.beginPath();
      contextRef.current.moveTo(offsetX, offsetY);
      setIsDrawing(true);
    }
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    
    const { offsetX, offsetY } = nativeEvent;
    if (contextRef.current) {
      contextRef.current.lineTo(offsetX, offsetY);
      contextRef.current.stroke();
    }
  };

  const stopDrawing = () => {
    if (contextRef.current) {
      contextRef.current.closePath();
      setIsDrawing(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas && contextRef.current) {
      contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const exportCanvas = (format) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `canvas.${format}`;
    link.href = canvas.toDataURL(`image/${format === 'jpg' ? 'jpeg' : format}`);
    link.click();
  };

  return (
    <div className="app-container">
      {/* Mobile Menu Button */}
      <div className="mobile-menu-button show-mobile">
        <button className="btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          ☰ Menu
        </button>
      </div>

      <div className="app-layout">
        {/* Sidebar - Hidden on mobile when menu is closed */}
        <div className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <h2 className="text-center">Canvas Tools</h2>
          
          <div className="tool-section">
            <h3>Tools</h3>
            <div className="tool-buttons">
              <button 
                className={`btn ${tool === "brush" ? "active" : ""}`}
                onClick={() => setTool("brush")}
              >
                Brush
              </button>
              <button 
                className={`btn ${tool === "eraser" ? "active" : ""}`}
                onClick={() => setTool("eraser")}
              >
                Eraser
              </button>
            </div>
          </div>

          <div className="tool-section">
            <h3>Brush Size: {brushSize}px</h3>
            <input 
              className="input-block"
              type="range" 
              min="1" 
              max="50" 
              value={brushSize} 
              onChange={(e) => setBrushSize(e.target.value)}
            />
          </div>

          <div className="tool-section">
            <h3>Color</h3>
            <input 
              className="input-block"
              type="color" 
              value={color} 
              onChange={(e) => setColor(e.target.value)}
            />
          </div>

          <div className="tool-section">
            <h3>Actions</h3>
            <button className="btn btn-error" onClick={clearCanvas}>Clear Canvas</button>
            <div className="export-buttons">
              <button className="btn btn-success" onClick={() => exportCanvas("png")}>Export PNG</button>
              <button className="btn btn-success" onClick={() => exportCanvas("jpeg")}>Export JPEG</button>
              <button className="btn btn-success" onClick={() => exportCanvas("webp")}>Export WebP</button>
            </div>
          </div>
        </div>

        {/* Overlay for mobile menu */}
        {isMobileMenuOpen && (
          <div 
            className="mobile-menu-overlay" 
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        {/* Canvas Area */}
        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
          ></canvas>
        </div>
      </div>

      <style jsx global>{`
        body {
          margin: 0;
          padding: 0;
          overflow: hidden;
          font-family: Arial, sans-serif;
        }

        .app-container {
          width: 100vw;
          height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .mobile-menu-button {
          display: none;
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 100;
        }

        .show-mobile {
          display: block;
        }

        .mobile-menu-button button {
          background: #007bff;
          color: white;
          border: none;
          padding: 10px 15px;
          font-size: 18px;
          border-radius: 4px;
          cursor: pointer;
        }

        .app-layout {
          display: flex;
          flex: 1;
          width: 100%;
          height: 100%;
        }

        .sidebar {
          width: 250px;
          background: #f8f9fa;
          padding: 20px;
          border-right: 1px solid #dee2e6;
          height: 100%;
          overflow-y: auto;
          transition: transform 0.3s ease;
        }

        .mobile-open {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          z-index: 99;
        }

        .tool-section {
          margin-bottom: 20px;
        }

        .tool-section h3 {
          margin-top: 0;
          margin-bottom: 10px;
        }

        .tool-buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 10px;
        }

        .tool-buttons button {
          flex: 1;
          padding: 8px;
          background: #e9ecef;
          border: 1px solid #ced4da;
          cursor: pointer;
          border-radius: 4px;
        }

        .tool-buttons button.active {
          background: #007bff;
          color: white;
        }

        input[type="range"] {
          width: 100%;
        }

        input[type="color"] {
          width: 100%;
          height: 40px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          padding: 4px;
        }

        .export-buttons {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 10px;
        }

        .export-buttons button {
          width: 100%;
          padding: 8px;
          background: #28a745;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .canvas-container {
          flex: 1;
          position: relative;
          background: #fff;
        }

        canvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          cursor: crosshair;
          background: white;
        }

        .mobile-menu-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          z-index: 98;
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .sidebar {
            position: absolute;
            transform: translateX(-100%);
            z-index: 99;
          }

          .sidebar.mobile-open {
            transform: translateX(0);
          }

          .canvas-container {
            width: 100%;
          }
          
          .mobile-menu-button {
            display: block;
          }
        }
      `}</style>
    </div>
  );
}