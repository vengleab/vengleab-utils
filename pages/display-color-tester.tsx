import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Monitor,
  Maximize2,
  Tv,
  Cpu,
  Layers,
  Grid as GridIcon,
  Info,
  Maximize,
  HelpCircle,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Compass
} from "lucide-react";
import Layout from "../components/Layout";
import { PageHeader, Button, Input, Grid, Card, Text, Panel, MetricCard, StatsGrid } from '../components/ui';
import PageContext from "../contexts/page";
import { PAGE } from "../constants/PageURL";

declare global {
  interface Document {
    webkitFullscreenElement?: Element | null;
    mozFullScreenElement?: Element | null;
    msFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => void;
    mozCancelFullScreen?: () => void;
    msExitFullscreen?: () => void;
  }
  interface HTMLElement {
    webkitRequestFullscreen?: () => void;
    mozRequestFullScreen?: () => void;
    msRequestFullscreen?: () => void;
  }
}

// Dead-pixel cycle colors preset array
const CYCLE_COLORS = [
  { hex: "#FFFFFF", name: "Pure White (Bright Pixels Test)" },
  { hex: "#000000", name: "Pure Black (Light Bleed & Stuck Pixels Test)" },
  { hex: "#FF0000", name: "Pure Red (Sub-Pixel Test)" },
  { hex: "#00FF00", name: "Pure Green (Sub-Pixel Test)" },
  { hex: "#0000FF", name: "Pure Blue (Sub-Pixel Test)" },
  { hex: "#FFFF00", name: "Vibrant Yellow" },
  { hex: "#FF00FF", name: "Vibrant Magenta" },
  { hex: "#00FFFF", name: "Vibrant Cyan" }
];

export default function DisplayColorTester() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenType, setFullscreenType] = useState<"solid" | "gradient" | "pattern" | null>(null); // "solid" | "gradient" | "pattern"
  const [activeColor, setActiveColor] = useState("#FFFFFF");
  const [cycleIndex, setCycleIndex] = useState(0);
  const [customColor, setCustomColor] = useState("#FF007F");
  const [specs, setSpecs] = useState({
    width: 1920,
    height: 1080,
    viewportWidth: 1920,
    viewportHeight: 1080,
    pixelRatio: 1,
    colorDepth: 24,
    orientation: "landscape"
  });

  const [showToast, setShowToast] = useState(false);
  const fullscreenContainerRef = useRef<HTMLDivElement>(null);

  // Fetch screen specifications dynamically on mounting & resizing
  useEffect(() => {
    const updateSpecs = () => {
      if (typeof window !== "undefined") {
        setSpecs({
          width: window.screen.width || 0,
          height: window.screen.height || 0,
          viewportWidth: window.innerWidth || 0,
          viewportHeight: window.innerHeight || 0,
          pixelRatio: window.devicePixelRatio || 1,
          colorDepth: window.screen.colorDepth || 24,
          orientation: window.innerWidth > window.innerHeight ? "landscape" : "portrait"
        });
      }
    };

    updateSpecs();
    window.addEventListener("resize", updateSpecs);
    return () => window.removeEventListener("resize", updateSpecs);
  }, []);

  // Listen to browser Fullscreen changes to cleanly sync React state
  useEffect(() => {
    const onFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
      if (!isCurrentlyFullscreen) {
        setFullscreenType(null);
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    document.addEventListener("mozfullscreenchange", onFullscreenChange);
    document.addEventListener("MSFullscreenChange", onFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", onFullscreenChange);
      document.removeEventListener("mozfullscreenchange", onFullscreenChange);
      document.removeEventListener("MSFullscreenChange", onFullscreenChange);
    };
  }, []);

  // Keyboard navigation & clicking listeners while in fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;

    // Show indicator toast on entry
    setShowToast(true);
    const timer = setTimeout(() => setShowToast(false), 3500);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (fullscreenType !== "solid") return; // cycle colors only in solid color mode

      if (e.key === "ArrowRight" || e.key === "Space" || e.key === " ") {
        e.preventDefault();
        const nextIdx = (cycleIndex + 1) % CYCLE_COLORS.length;
        setCycleIndex(nextIdx);
        setActiveColor(CYCLE_COLORS[nextIdx].hex);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prevIdx = (cycleIndex - 1 + CYCLE_COLORS.length) % CYCLE_COLORS.length;
        setCycleIndex(prevIdx);
        setActiveColor(CYCLE_COLORS[prevIdx].hex);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [isFullscreen, cycleIndex, fullscreenType]);

  const launchFullscreen = (type: "solid" | "gradient" | "pattern", colorOrPatternHex: string) => {
    setFullscreenType(type);
    if (type === "solid") {
      // If it's a solid preset color, match our cycle index
      const presetIdx = CYCLE_COLORS.findIndex(c => c.hex === colorOrPatternHex);
      if (presetIdx !== -1) {
        setCycleIndex(presetIdx);
        setActiveColor(colorOrPatternHex);
      } else {
        setActiveColor(colorOrPatternHex); // custom hex
      }
    } else {
      setActiveColor(colorOrPatternHex); // gradient or pattern code identifier
    }

    const container = fullscreenContainerRef.current;
    if (container) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (container.mozRequestFullScreen) {
        container.mozRequestFullScreen();
      } else if (container.msRequestFullscreen) {
        container.msRequestFullscreen();
      }
    }
  };

  const exitFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  };

  const handleFullscreenClick = () => {
    // Left-clicking inside solid fullscreen mode cycles colors. Right-clicking or ESC exits.
    if (fullscreenType === "solid") {
      const nextIdx = (cycleIndex + 1) % CYCLE_COLORS.length;
      setCycleIndex(nextIdx);
      setActiveColor(CYCLE_COLORS[nextIdx].hex);
    } else {
      exitFullscreen();
    }
  };

  // Render Fullscreen Overlays for Gradients and Focus Patterns
  const renderFullscreenContent = () => {
    if (fullscreenType === "solid") {
      return (
        <div
          className="w-full h-full cursor-pointer transition-colors duration-150"
          style={{ backgroundColor: activeColor }}
          onClick={handleFullscreenClick}
        />
      );
    }

    if (fullscreenType === "gradient") {
      if (activeColor === "gray-bands") {
        return (
          <div className="w-full h-full flex cursor-pointer select-none" onClick={exitFullscreen}>
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="flex-1 h-full"
                style={{
                  backgroundColor: `rgb(${Math.round(i * 28.33)}, ${Math.round(
                    i * 28.33
                  )}, ${Math.round(i * 28.33)})`
                }}
              />
            ))}
          </div>
        );
      }

      if (activeColor === "gray-smooth") {
        return (
          <div
            className="w-full h-full bg-gradient-to-r from-black to-white cursor-pointer select-none"
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "rgb-red") {
        return (
          <div
            className="w-full h-full bg-gradient-to-r from-black to-red-600 cursor-pointer select-none"
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "rgb-green") {
        return (
          <div
            className="w-full h-full bg-gradient-to-r from-black to-green-600 cursor-pointer select-none"
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "rgb-blue") {
        return (
          <div
            className="w-full h-full bg-gradient-to-r from-black to-blue-600 cursor-pointer select-none"
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "rainbow") {
        return (
          <div
            className="w-full h-full cursor-pointer select-none"
            style={{
              background: "linear-gradient(to right, red, yellow, green, cyan, blue, magenta, red)"
            }}
            onClick={exitFullscreen}
          />
        );
      }
    }

    if (fullscreenType === "pattern") {
      if (activeColor === "focus-grid") {
        return (
          <div
            className="w-full h-full bg-black cursor-pointer select-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, #333333 1px, transparent 1px), linear-gradient(to bottom, #333333 1px, transparent 1px)",
              backgroundSize: "20px 20px"
            }}
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "checkerboard") {
        return (
          <div
            className="w-full h-full bg-black cursor-pointer select-none"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #181818 25%, transparent 25%), linear-gradient(-45deg, #181818 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #181818 75%), linear-gradient(-45deg, transparent 75%, #181818 75%)",
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0px"
            }}
            onClick={exitFullscreen}
          />
        );
      }

      if (activeColor === "vert-lines") {
        return (
          <div
            className="w-full h-full bg-black cursor-pointer select-none"
            style={{
              backgroundImage: "linear-gradient(to right, #222222 2px, transparent 2px)",
              backgroundSize: "4px 100%"
            }}
            onClick={exitFullscreen}
          />
        );
      }
    }

    return null;
  };

  return (
    <PageContext.Provider value={{ activeItem: PAGE.DISPLAY_COLOR_TESTER }}>
      <Layout>
        {/* Hidden Container utilized by browser Fullscreen API */}
        <div
          ref={fullscreenContainerRef}
          className={`w-full h-full bg-black overflow-hidden flex items-center justify-center ${
            isFullscreen ? "fixed inset-0 z-50 block" : "hidden"
          }`}
        >
          {isFullscreen && (
            <>
              {renderFullscreenContent()}

              {/* Floating Entry Indicator */}
              <AnimatePresence>
                {showToast && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 30 }}
                    className="absolute bottom-10 px-6 py-3.5 bg-black/85 backdrop-blur-md border border-zinc-800 rounded-2xl text-center text-xs text-white max-w-sm pointer-events-none shadow-2xl space-y-1 select-none z-[100]"
                  >
                    <span className="font-extrabold text-sm block tracking-wide">TRUE FULLSCREEN ACTIVE</span>
                    <span className="opacity-80 block font-medium">
                      {fullscreenType === "solid"
                        ? "Click or use Space/Arrows to cycle colors."
                        : "Click anywhere to exit."}
                    </span>
                    <span className="opacity-60 block text-[10px] uppercase font-bold pt-1">
                      Press ESC to exit testing
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Regular Page Render */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex flex-col space-y-6"
        >
          <PageHeader title="Display Tester" description="Check colors, dead pixels, contrast, and backlight uniformity on your display." />

          {/* Top Specifications Grid */}
          <StatsGrid columns={3}>
            <MetricCard icon={<Tv />} label="Screen resolution" value={`${specs.width} × ${specs.height}`} />
            <MetricCard icon={<Compass />} label="Viewport area" value={`${specs.viewportWidth} × ${specs.viewportHeight}`} />
            <MetricCard icon={<Sparkles />} label="Pixel ratio (HiDPI)" value={`${specs.pixelRatio}× ${specs.pixelRatio > 1.5 ? "(Retina)" : "(Standard)"}`} />
            <MetricCard icon={<Layers />} label="Color depth" value={`${specs.colorDepth}-bit`} />
            <MetricCard icon={<Cpu />} label="Layout orientation" value={specs.orientation} />
          </StatsGrid>

          {/* Main Tests Dashboard Grid */}
          <Grid columns={2} gap="lg">

            {/* Section 1: Solid Colors Dead Pixel Cycle */}
            <Panel className="space-y-4" padding="md" title={<><Maximize2 className="w-5 h-5 text-rose-500" />Dead Pixel & Light Bleed Solid Tests
              </>} description={<>Solid fullscreen backgrounds help you instantly spot dead sub-pixels (black dots), bright/stuck sub-pixels (always-on colors), or uneven edge backlight bleeding (pure black test).
              </>}>



              <div className="grid grid-cols-4 gap-3 pt-2">
                {CYCLE_COLORS.map((col) => (
                  <Button variant="option"
                    key={col.hex}
                    onClick={() => launchFullscreen("solid", col.hex)}
                    direction="column"
                  >
                    <div
                      className="w-full h-12 rounded-xl border border-slate-200 group-hover:scale-105 group-hover:shadow transition-all relative overflow-hidden"
                      style={{ backgroundColor: col.hex }}
                    >
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Maximize className="w-4 h-4 text-white drop-shadow" />
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 truncate w-full">
                      {col.name.split(" ")[1] || col.name}
                    </span>
                  </Button>
                ))}
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl flex items-center justify-between text-xs text-slate-600">
                <span>Or cycle all solids in a hands-on sequence:</span>
                <Button variant="primary"
                  onClick={() => launchFullscreen("solid", CYCLE_COLORS[0].hex)}

                >
                  Start Cycle Sequence
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Panel>

            {/* Section 2: Contrast & Gradient Calibration */}
            <Panel className="space-y-4" padding="md" title={<><Layers className="w-5 h-5 text-lime-500" />Contrast & Gradient Calibration Sweeps
              </>} description={<>Observe the rendering of grey bands and smooth sweeps to evaluate your panel's contrast response limits and color banding depth levels.
              </>}>



              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { id: "gray-bands", name: "10-Step Grayscale", desc: "Checks clipping of whites/blacks" },
                  { id: "gray-smooth", name: "Smooth Grayscale", desc: "Reveals banding artifacts" },
                  { id: "rgb-red", name: "Red Gradient", desc: "Evaluates red channel saturation" },
                  { id: "rgb-green", name: "Green Gradient", desc: "Evaluates green channel saturation" },
                  { id: "rgb-blue", name: "Blue Gradient", desc: "Evaluates blue channel saturation" },
                  { id: "rainbow", name: "Smooth HSV Spectrum", desc: "Tests continuous spectrum blend" }
                ].map((grad) => (
                  <Button variant="option"
                    key={grad.id}
                    onClick={() => launchFullscreen("gradient", grad.id)}
                    align="between" direction="column"
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-700 block group-hover:text-rose-600 transition-colors">
                        {grad.name}
                      </span>
                      <span className="text-[10px] text-slate-500 block pt-0.5 leading-tight">
                        {grad.desc}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-0.5 mt-auto">
                      Fullscreen <Maximize className="w-2.5 h-2.5" />
                    </span>
                  </Button>
                ))}
              </div>
            </Panel>

            {/* Section 3: Fine Patterns Convergence & Scaling */}
            <Panel className="space-y-4" padding="md" title={<><GridIcon className="w-5 h-5 text-emerald-500" />Convergence, Sharpness & Focus Patterns
              </>} description={<>Focus lines, checkerboards, and vertical strips reveal sharpness anomalies, bad pixel-mapping configurations, and image scaling artifacts.
              </>}>



              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { id: "focus-grid", name: "Thin Focus Grid", previewClass: "bg-black border border-zinc-800" },
                  { id: "checkerboard", name: "Fine Checkerboard", previewClass: "bg-zinc-800" },
                  { id: "vert-lines", name: "Vertical Striping", previewClass: "bg-black" }
                ].map((pat) => (
                  <Button variant="option"
                    key={pat.id}
                    onClick={() => launchFullscreen("pattern", pat.id)}
                    direction="column"
                  >
                    <div className="w-full h-14 rounded-2xl border border-slate-200 bg-slate-50 group-hover:scale-105 group-hover:shadow transition-all flex items-center justify-center relative overflow-hidden">
                      <GridIcon className="w-5 h-5 text-slate-500 opacity-60" />
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Maximize className="w-4 h-4 text-slate-800 drop-shadow" />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 block">
                      {pat.name}
                    </span>
                  </Button>
                ))}
              </div>
            </Panel>

            {/* Section 4: Interactive Custom Color Selection */}
            <Card className="space-y-4 flex flex-col justify-between" padding="md">
              <div>
                <Text as="h2" variant="heading" className="flex items-center gap-2 shrink-0">
                  <RefreshCw className="w-5 h-5 text-lime-500" />
                  Custom Color Inspector Canvas
                </Text>
                <Text variant="caption" tone="muted" className="mb-4">
                  Select a custom hex value with the color picker utility and deploy it onto fullscreen canvas to inspect specific custom display bounds.
                </Text>

                <div className="flex items-center gap-4 bg-slate-50 border border-slate-200/60 p-4 rounded-2xl">
                  {/* Styled circular color picker wrapper */}
                  <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden border border-slate-200 cursor-pointer shadow-sm">
                    <Input
                      type="color"
                      aria-label="Choose a color"
                      value={/^#[0-9a-fA-F]{6}$/.test(customColor) ? customColor : "#000000"}
                      onChange={(e) => setCustomColor(e.target.value)}

                    />
                    <div className="w-full h-full" style={{ backgroundColor: customColor }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Inspect Color HEX
                    </span>
                    <Input
                      type="text"
                      aria-label="Color hex value"
                      aria-invalid={!/^#[0-9a-fA-F]{6}$/.test(customColor)}
                      aria-describedby="color-format-help"
                      value={customColor.toUpperCase()}
                      onChange={(e) => setCustomColor(e.target.value)}
                      font="mono"
                    />
                  </div>

                  <Button variant="primary"
                    onClick={() => launchFullscreen("solid", customColor)}
                    disabled={!/^#[0-9a-fA-F]{6}$/.test(customColor)}

                  >
                    Launch Fullscreen
                  </Button>
                </div>
                <Text id="color-format-help" variant="caption" tone="muted" className="mt-2">Enter a six-digit hex color, such as #FF007F.</Text>
              </div>

              {/* Brief Quick Tips Footer block */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2.5 text-[11px] text-slate-500 leading-normal">
                <Info className="w-4 h-4 text-lime-500 shrink-0 mt-0.5" />
                <span>
                  Tip: Wipe down your monitor screen with a microfiber cloth before starting stuck pixel tests to avoid mistaking real-world dust for monitor issues!
                </span>
              </div>
            </Card>

          </Grid>

          {/* Informational Guidance Alert Box */}
          <div className="bg-rose-50/50 border border-rose-200/60 rounded-2xl p-4 flex gap-3 text-xs text-rose-800 leading-relaxed">
            <HelpCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <div>
              <span className="font-bold block mb-0.5">Stuck Pixel Revival Guidance</span>
              If you locate a stuck sub-pixel (which remains continuously green, red, or blue), you can sometimes massage it back to action. Open a solid bright fullscreen canvas and gently apply light focal pressure using a soft microfiber cloth for a few seconds. Alternatively, flash active high-frequency color boxes over the area for an extended period to stimulate electrical connections.
            </div>
          </div>
        </motion.div>
      </Layout>
    </PageContext.Provider>
  );
}
