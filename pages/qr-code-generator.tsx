import { Panel, PageHeader, Alert, Button, Input, Textarea, Select, Label, Stack, Card, Grid, Toolbar, Field } from '../components/ui';
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QrCode, Download, Copy, Check, RefreshCw, Link as LinkIcon, Wifi, Mail, Phone, MessageSquare, UserCheck, Sliders, Palette, Image as ImageIcon, Sparkles, Info } from "lucide-react";
import Layout from "../components/Layout";
import qrcode from "qrcode-generator";

const SHAPE = {
  SQUARE: "square",
  ROUNDED: "rounded",
  CIRCLE: "circle"
};

const PRESET_LOGOS = {
  github: {
    name: "GitHub",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>`,
    color: "#181717"
  },
  google: {
    name: "Google",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114-3.555 0-6.444-2.889-6.444-6.444s2.889-6.444 6.444-6.444c1.604 0 3.06.595 4.17 1.583l3.078-3.078C18.665 1.702 15.65 0 12.24 0 5.48 0 0 5.48 0 12.24s5.48 12.24 12.24 12.24c6.7 0 12.24-5.48 12.24-12.24 0-.82-.07-1.61-.2-2.385H12.24z"/></svg>`,
    color: "#ea4335"
  },
  wifi: {
    name: "Wi-Fi",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M12 20h.01"/><path d="M8.5 16.5c3.5-3.5 3.5-3.5 7 0"/><path d="M5 13c5-5 9-5 14 0"/><path d="M1.5 9.5c7-7 14-7 21 0"/></svg>`,
    color: "#4f46e5"
  },
  link: {
    name: "Link",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    color: "#2563eb"
  },
  mail: {
    name: "Email",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    color: "#e11d48"
  },
  phone: {
    name: "Phone",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    color: "#059669"
  }
};

export default function QRCodeGenerator() {
  // Navigation / Tabs state
  const [activeTab, setActiveTab] = useState("url"); // url, wifi, email, phone, sms, vcard
  const [optionTab, setOptionTab] = useState("content"); // content, style, color, logo

  // Input Data States
  const [url, setUrl] = useState("https://google.com");
  const [wifiSSID, setWifiSSID] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState("WPA"); // WPA, WEP, nopass
  const [wifiHidden, setWifiHidden] = useState(false);

  const [emailRecipient, setEmailRecipient] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const [phoneNum, setPhoneNum] = useState("");

  const [smsNum, setSmsNum] = useState("");
  const [smsMessage, setSmsMessage] = useState("");

  const [vcardFirst, setVcardFirst] = useState("");
  const [vcardLast, setVcardLast] = useState("");
  const [vcardOrg, setVcardOrg] = useState("");
  const [vcardTitle, setVcardTitle] = useState("");
  const [vcardPhone, setVcardPhone] = useState("");
  const [vcardEmail, setVcardEmail] = useState("");
  const [vcardUrl, setVcardUrl] = useState("");
  const [vcardAddress, setVcardAddress] = useState("");

  // Styling Customizations
  const [fgType, setFgType] = useState("solid"); // solid, gradient
  const [fgColor, setFgColor] = useState("#173c24"); // deep green
  const [fgColor2, setFgColor2] = useState("#06b6d4"); // cyan-500
  const [gradientType, setGradientType] = useState("linear"); // linear, radial
  const [gradientAngle, setGradientAngle] = useState(45);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [bgTransparent, setBgTransparent] = useState(false);

  const [moduleShape, setModuleShape] = useState(SHAPE.SQUARE); // square, circle, rounded
  const [eyeFrameShape, setEyeFrameShape] = useState(SHAPE.SQUARE); // square, rounded, circle
  const [eyeBallShape, setEyeBallShape] = useState(SHAPE.SQUARE); // square, rounded, circle

  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("H"); // L, M, Q, H

  const [logoType, setLogoType] = useState("none"); // none, preset, custom
  const [presetLogo, setPresetLogo] = useState("link");
  const [customLogoFile, setCustomLogoFile] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(22); // 15% to 30%
  const [logoMask, setLogoMask] = useState(true);
  const [logoShape, setLogoShape] = useState(SHAPE.CIRCLE); // circle, square, rounded
  const [logoBgColor, setLogoBgColor] = useState("#ffffff");
  const [logoPadding, setLogoPadding] = useState(1);

  // App Output States
  const [qrSize, setQrSize] = useState(512); // export resolution
  const [copied, setCopied] = useState(false);
  const [copiedSVG, setCopiedSVG] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoImageRef = useRef<HTMLImageElement>(null);

  // Parse fields into a standardized QR Code payload
  const getPayload = () => {
    switch (activeTab) {
      case "url":
        return url || "";
      case "wifi":
        const escape = (str: string) => str.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/:/g, "\\:").replace(/,/g, "\\,");
        return `WIFI:S:${escape(wifiSSID)};T:${wifiSecurity};P:${escape(wifiPassword)};${wifiHidden ? "H:true" : ""};`;
      case "email":
        return `mailto:${emailRecipient}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      case "phone":
        return `tel:${phoneNum}`;
      case "sms":
        return `smsto:${smsNum}:${smsMessage}`;
      case "vcard":
        let vcard = "BEGIN:VCARD\nVERSION:3.0\n";
        if (vcardLast || vcardFirst) vcard += `N:${vcardLast};${vcardFirst};;;\nFN:${vcardFirst} ${vcardLast}\n`;
        if (vcardOrg) vcard += `ORG:${vcardOrg}\n`;
        if (vcardTitle) vcard += `TITLE:${vcardTitle}\n`;
        if (vcardPhone) vcard += `TEL;TYPE=CELL:${vcardPhone}\n`;
        if (vcardEmail) vcard += `EMAIL;TYPE=INTERNET:${vcardEmail}\n`;
        if (vcardUrl) vcard += `URL:${vcardUrl}\n`;
        if (vcardAddress) vcard += `ADR;TYPE=WORK:;;${vcardAddress};;;;\n`;
        vcard += "END:VCARD";
        return vcard;
      default:
        return "";
    }
  };

  // Helper to determine if cell is inside the corner eyes (7x7 zones)
  const isEye = (row: number, col: number, moduleCount: number) => {
    // Top-Left Eye
    if (row < 7 && col < 7) return true;
    // Top-Right Eye
    if (row < 7 && col >= moduleCount - 7) return true;
    // Bottom-Left Eye
    if (row >= moduleCount - 7 && col < 7) return true;
    return false;
  };

  // Generate QR Code Matrix and Draw to HTML5 Canvas
  const drawQRCode = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const text = getPayload();
    if (!text) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    setLoading(true);

    try {
      // 0 means auto-detect QR Version size
      const qr = qrcode(0, errorCorrection);
      qr.addData(text, "Byte");
      qr.make();

      const moduleCount = qr.getModuleCount();
      const canvasSize = 1024; // Draw at a high double-resolution for razor-sharp rendering
      canvas.width = canvasSize;
      canvas.height = canvasSize;

      const cellSize = canvasSize / moduleCount;

      // 1. Draw Background
      ctx.clearRect(0, 0, canvasSize, canvasSize);
      if (!bgTransparent) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvasSize, canvasSize);
      }

      // 2. Set Up Color Gradient / Solid
      let fillStyle: string | CanvasGradient = fgColor;
      if (fgType === "gradient") {
        if (gradientType === "linear") {
          const angleRad = (gradientAngle * Math.PI) / 180;
          const r = canvasSize / 2;
          const cx = canvasSize / 2;
          const cy = canvasSize / 2;
          const startX = cx - Math.cos(angleRad) * r;
          const startY = cy - Math.sin(angleRad) * r;
          const endX = cx + Math.cos(angleRad) * r;
          const endY = cy + Math.sin(angleRad) * r;

          const linearGrad = ctx.createLinearGradient(startX, startY, endX, endY);
          linearGrad.addColorStop(0, fgColor);
          linearGrad.addColorStop(1, fgColor2);
          fillStyle = linearGrad;
        } else {
          const radialGrad = ctx.createRadialGradient(
            canvasSize / 2,
            canvasSize / 2,
            50,
            canvasSize / 2,
            canvasSize / 2,
            canvasSize * 0.7
          );
          radialGrad.addColorStop(0, fgColor);
          radialGrad.addColorStop(1, fgColor2);
          fillStyle = radialGrad;
        }
      }
      ctx.fillStyle = fillStyle;

      // 3. Define Masking Region for Logo
      let logoStart = -1;
      let logoEnd = -1;
      if (logoType !== "none" && logoMask) {
        // Calculate size of the logo in terms of modules
        const logoModules = Math.ceil(moduleCount * (logoSize / 100));
        // Force the alignment to match moduleCount's parity so it centers perfectly
        const alignedModules = logoModules % 2 === moduleCount % 2 ? logoModules : logoModules + 1;
        logoStart = Math.floor((moduleCount - alignedModules) / 2);
        logoEnd = logoStart + alignedModules;
      }

      // Helper: Draw rounded rect
      const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
        if (r > w / 2) r = w / 2;
        if (r > h / 2) r = h / 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };

      // 4. Draw Modules
      for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
          // Skip drawing eyes inside standard loop (eyes drawn in specialized styling loop next)
          if (isEye(r, c, moduleCount)) continue;

          // Skip drawing if inside logo mask region
          if (r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd) continue;

          if (qr.isDark(r, c)) {
            const x = c * cellSize;
            const y = r * cellSize;

            ctx.fillStyle = fillStyle;

            if (moduleShape === SHAPE.SQUARE) {
              // Add +0.5 to prevent tiny rendering gaps between neighboring sub-pixels
              ctx.fillRect(x, y, cellSize + 0.5, cellSize + 0.5);
            } else if (moduleShape === SHAPE.CIRCLE) {
              ctx.beginPath();
              ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.4, 0, 2 * Math.PI);
              ctx.fill();
            } else if (moduleShape === SHAPE.ROUNDED) {
              drawRoundRect(x + cellSize * 0.1, y + cellSize * 0.1, cellSize * 0.8, cellSize * 0.8, cellSize * 0.25);
              ctx.fill();
            }
          }
        }
      }

      // 5. Draw Eye Structures
      const drawCustomEye = (startX: number, startY: number) => {
        const eyeSize = 7 * cellSize;

        // Path subtraction for Eye Frame to look clean even on transparent backgrounds
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        if (eyeFrameShape === SHAPE.SQUARE) {
          ctx.rect(startX, startY, eyeSize, eyeSize);
          ctx.rect(startX + cellSize, startY + cellSize, eyeSize - 2 * cellSize, eyeSize - 2 * cellSize);
        } else if (eyeFrameShape === SHAPE.ROUNDED) {
          drawRoundRect(startX, startY, eyeSize, eyeSize, cellSize * 1.8);
          drawRoundRect(startX + cellSize, startY + cellSize, eyeSize - 2 * cellSize, eyeSize - 2 * cellSize, cellSize * 1.0);
        } else if (eyeFrameShape === SHAPE.CIRCLE) {
          ctx.arc(startX + eyeSize / 2, startY + eyeSize / 2, eyeSize / 2, 0, 2 * Math.PI);
          ctx.arc(startX + eyeSize / 2, startY + eyeSize / 2, (eyeSize - 2 * cellSize) / 2, 0, 2 * Math.PI);
        }
        ctx.fill("evenodd");

        // Eye Ball
        const ballSize = 3 * cellSize;
        const ballX = startX + 2 * cellSize;
        const ballY = startY + 2 * cellSize;

        ctx.beginPath();
        if (eyeBallShape === SHAPE.SQUARE) {
          ctx.rect(ballX, ballY, ballSize, ballSize);
        } else if (eyeBallShape === SHAPE.ROUNDED) {
          drawRoundRect(ballX, ballY, ballSize, ballSize, cellSize * 0.8);
        } else if (eyeBallShape === SHAPE.CIRCLE) {
          ctx.arc(ballX + ballSize / 2, ballY + ballSize / 2, ballSize / 2, 0, 2 * Math.PI);
        }
        ctx.fill();
      };

      // Draw 3 Corner Eyes
      drawCustomEye(0, 0); // Top Left
      drawCustomEye((moduleCount - 7) * cellSize, 0); // Top Right
      drawCustomEye(0, (moduleCount - 7) * cellSize); // Bottom Left

      // 6. Draw Logo Integration
      if (logoType !== "none") {
        const logoTargetSize = canvasSize * (logoSize / 100);
        const logoX = (canvasSize - logoTargetSize) / 2;
        const logoY = (canvasSize - logoTargetSize) / 2;

        // Draw backing mask
        ctx.fillStyle = logoBgColor;
        ctx.beginPath();
        if (logoShape === SHAPE.CIRCLE) {
          ctx.arc(canvasSize / 2, canvasSize / 2, logoTargetSize / 2 + logoPadding * 8, 0, 2 * Math.PI);
          ctx.fill();
        } else if (logoShape === SHAPE.ROUNDED) {
          drawRoundRect(
            logoX - logoPadding * 6,
            logoY - logoPadding * 6,
            logoTargetSize + logoPadding * 12,
            logoTargetSize + logoPadding * 12,
            logoTargetSize * 0.25
          );
          ctx.fill();
        } else if (logoShape === SHAPE.SQUARE) {
          ctx.fillRect(
            logoX - logoPadding * 6,
            logoY - logoPadding * 6,
            logoTargetSize + logoPadding * 12,
            logoTargetSize + logoPadding * 12
          );
        }

        // Draw the logo itself
        const renderLogoImage = (img: HTMLImageElement) => {
          ctx.beginPath();
          ctx.save();
          // Clip logo into matching shape
          if (logoShape === SHAPE.CIRCLE) {
            ctx.arc(canvasSize / 2, canvasSize / 2, logoTargetSize / 2, 0, 2 * Math.PI);
            ctx.clip();
          } else if (logoShape === SHAPE.ROUNDED) {
            drawRoundRect(logoX, logoY, logoTargetSize, logoTargetSize, logoTargetSize * 0.2);
            ctx.clip();
          }
          ctx.drawImage(img, logoX, logoY, logoTargetSize, logoTargetSize);
          ctx.restore();
        };

        if (logoType === "preset") {
          const preset = PRESET_LOGOS[presetLogo as keyof typeof PRESET_LOGOS];
          if (preset) {
            // Draw Preset Logo Vector via temporary Image Element
            const svgString = preset.svg.replace("fill=\"currentColor\"", `fill="${preset.color || fgColor}"`);
            const blob = new Blob([svgString], { type: "image/svg+xml" });
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => {
              renderLogoImage(img);
              URL.revokeObjectURL(url);
            };
            img.src = url;
          }
        } else if (logoType === "custom" && customLogoFile) {
          const img = new Image();
          img.onload = () => {
            renderLogoImage(img);
          };
          img.src = customLogoFile;
        }
      }
    } catch (e) {
      console.error("Error drawing QR Code matrix", e);
    } finally {
      setLoading(false);
    }
  };

  // Trigger drawing on customizations or active values change
  useEffect(() => {
    drawQRCode();
  }, [
    activeTab,
    url,
    wifiSSID,
    wifiPassword,
    wifiSecurity,
    wifiHidden,
    emailRecipient,
    emailSubject,
    emailBody,
    phoneNum,
    smsNum,
    smsMessage,
    vcardFirst,
    vcardLast,
    vcardOrg,
    vcardTitle,
    vcardPhone,
    vcardEmail,
    vcardUrl,
    vcardAddress,
    fgType,
    fgColor,
    fgColor2,
    gradientType,
    gradientAngle,
    bgColor,
    bgTransparent,
    moduleShape,
    eyeFrameShape,
    eyeBallShape,
    errorCorrection,
    logoType,
    presetLogo,
    customLogoFile,
    logoSize,
    logoMask,
    logoShape,
    logoBgColor,
    logoPadding
  ]);

  // Handle Logo Uploading
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (typeof uploadEvent.target?.result !== "string") return;
        setCustomLogoFile(uploadEvent.target.result);
        setLogoType("custom");
      };
      reader.readAsDataURL(file);
    }
  };

  // Clear upload file
  const removeCustomLogo = () => {
    setCustomLogoFile(null);
    setLogoType("none");
  };

  // SVG String builder for scalable vectors export
  const generateSVGString = () => {
    const text = getPayload();
    if (!text) return "";

    try {
      const qr = qrcode(0, errorCorrection);
      qr.addData(text, "Byte");
      qr.make();

      const moduleCount = qr.getModuleCount();
      const size = qrSize;
      const cellSize = size / moduleCount;

      let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">\n`;

      // 1. Add Gradients Defs
      if (fgType === "gradient") {
        svg += `  <defs>\n`;
        if (gradientType === "linear") {
          const angleRad = (gradientAngle * Math.PI) / 180;
          const r = size / 2;
          const cx = size / 2;
          const cy = size / 2;
          const startX = ((cx - Math.cos(angleRad) * r) / size) * 100;
          const startY = ((cy - Math.sin(angleRad) * r) / size) * 100;
          const endX = ((cx + Math.cos(angleRad) * r) / size) * 100;
          const endY = ((cy + Math.sin(angleRad) * r) / size) * 100;

          svg += `    <linearGradient id="qr-grad" x1="${startX.toFixed(1)}%" y1="${startY.toFixed(1)}%" x2="${endX.toFixed(1)}%" y2="${endY.toFixed(1)}%">\n`;
        } else {
          svg += `    <radialGradient id="qr-grad" cx="50%" cy="50%" r="70%" fx="50%" fy="50%">\n`;
        }
        svg += `      <stop offset="0%" stop-color="${fgColor}" />\n`;
        svg += `      <stop offset="100%" stop-color="${fgColor2}" />\n`;
        svg += `    </radialGradient>\n`;
        svg += `  </defs>\n`;
      }

      // 2. Background
      if (!bgTransparent) {
        svg += `  <rect width="100%" height="100%" fill="${bgColor}" />\n`;
      }

      const fillRef = fgType === "gradient" ? "url(#qr-grad)" : fgColor;

      // 3. Mask calculation
      let logoStart = -1;
      let logoEnd = -1;
      if (logoType !== "none" && logoMask) {
        const logoModules = Math.ceil(moduleCount * (logoSize / 100));
        const alignedModules = logoModules % 2 === moduleCount % 2 ? logoModules : logoModules + 1;
        logoStart = Math.floor((moduleCount - alignedModules) / 2);
        logoEnd = logoStart + alignedModules;
      }

      // Helper: SVG Rounded Rect Path
      const getRoundedRectPath = (x: number, y: number, w: number, h: number, r: number) => {
        if (r > w / 2) r = w / 2;
        return `M ${x + r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
      };

      // 4. Modules Path
      let pathData = "";
      for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
          if (isEye(r, c, moduleCount)) continue;
          if (r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd) continue;

          if (qr.isDark(r, c)) {
            const x = c * cellSize;
            const y = r * cellSize;

            if (moduleShape === SHAPE.SQUARE) {
              pathData += `M ${x.toFixed(2)} ${y.toFixed(2)} h ${(cellSize + 0.1).toFixed(2)} v ${(cellSize + 0.1).toFixed(2)} h -${(cellSize + 0.1).toFixed(2)} Z `;
            } else if (moduleShape === SHAPE.CIRCLE) {
              const cx = x + cellSize / 2;
              const cy = y + cellSize / 2;
              const rad = cellSize * 0.4;
              pathData += `M ${cx.toFixed(2)} ${(cy - rad).toFixed(2)} a ${rad.toFixed(2)} ${rad.toFixed(2)} 0 1 1 0 ${(rad * 2).toFixed(2)} a ${rad.toFixed(2)} ${rad.toFixed(2)} 0 1 1 0 -${(rad * 2).toFixed(2)} Z `;
            } else if (moduleShape === SHAPE.ROUNDED) {
              pathData += getRoundedRectPath(x + cellSize * 0.1, y + cellSize * 0.1, cellSize * 0.8, cellSize * 0.8, cellSize * 0.25) + " ";
            }
          }
        }
      }

      if (pathData) {
        svg += `  <path d="${pathData.trim()}" fill="${fillRef}" />\n`;
      }

      // 5. Custom Eyes Paths
      const getCustomEyeSVG = (startX: number, startY: number) => {
        const eyeSize = 7 * cellSize;
        let framePath = "";

        if (eyeFrameShape === SHAPE.SQUARE) {
          framePath += `M ${startX} ${startY} h ${eyeSize} v ${eyeSize} h -${eyeSize} Z M ${startX + cellSize} ${startY + cellSize} v ${eyeSize - 2 * cellSize} h ${eyeSize - 2 * cellSize} v -${eyeSize - 2 * cellSize} Z`;
        } else if (eyeFrameShape === SHAPE.ROUNDED) {
          const outerRounded = getRoundedRectPath(startX, startY, eyeSize, eyeSize, cellSize * 1.8);
          const innerRounded = getRoundedRectPath(startX + cellSize, startY + cellSize, eyeSize - 2 * cellSize, eyeSize - 2 * cellSize, cellSize * 1.0);
          // Combine using EvenOdd fill rule by reversing direction
          framePath += `${outerRounded} ${innerRounded}`;
        } else if (eyeFrameShape === SHAPE.CIRCLE) {
          const cx = startX + eyeSize / 2;
          const cy = startY + eyeSize / 2;
          const r1 = eyeSize / 2;
          const r2 = (eyeSize - 2 * cellSize) / 2;
          framePath += `M ${cx} ${cy - r1} a ${r1} ${r1} 0 1 1 0 ${r1 * 2} a ${r1} ${r1} 0 1 1 0 -${r1 * 2} Z M ${cx} ${cy - r2} a ${r2} ${r2} 0 1 0 0 ${r2 * 2} a ${r2} ${r2} 0 1 0 0 -${r2 * 2} Z`;
        }

        // Eyeball path
        const ballSize = 3 * cellSize;
        const ballX = startX + 2 * cellSize;
        const ballY = startY + 2 * cellSize;
        let ballPath = "";

        if (eyeBallShape === SHAPE.SQUARE) {
          ballPath += `M ${ballX} ${ballY} h ${ballSize} v ${ballSize} h -${ballSize} Z`;
        } else if (eyeBallShape === SHAPE.ROUNDED) {
          ballPath += getRoundedRectPath(ballX, ballY, ballSize, ballSize, cellSize * 0.8);
        } else if (eyeBallShape === SHAPE.CIRCLE) {
          const cx = ballX + ballSize / 2;
          const cy = ballY + ballSize / 2;
          const r = ballSize / 2;
          ballPath += `M ${cx} ${cy - r} a ${r} ${r} 0 1 1 0 ${r * 2} a ${r} ${r} 0 1 1 0 -${r * 2} Z`;
        }

        return `  <path d="${framePath}" fill="${fillRef}" fill-rule="evenodd" />\n  <path d="${ballPath}" fill="${fillRef}" />\n`;
      };

      svg += getCustomEyeSVG(0, 0); // Top Left
      svg += getCustomEyeSVG((moduleCount - 7) * cellSize, 0); // Top Right
      svg += getCustomEyeSVG(0, (moduleCount - 7) * cellSize); // Bottom Left

      // 6. Logo Integration
      if (logoType !== "none") {
        const logoTargetSize = size * (logoSize / 100);
        const logoX = (size - logoTargetSize) / 2;
        const logoY = (size - logoTargetSize) / 2;

        // backing mask
        let backingPath = "";
        const paddingOffset = logoPadding * 6;
        if (logoShape === SHAPE.CIRCLE) {
          const rad = logoTargetSize / 2 + paddingOffset;
          backingPath = `M ${size / 2} ${(size / 2 - rad)} a ${rad} ${rad} 0 1 1 0 ${rad * 2} a ${rad} ${rad} 0 1 1 0 -${rad * 2} Z`;
        } else if (logoShape === SHAPE.ROUNDED) {
          backingPath = getRoundedRectPath(logoX - paddingOffset, logoY - paddingOffset, logoTargetSize + paddingOffset * 2, logoTargetSize + paddingOffset * 2, logoTargetSize * 0.25);
        } else {
          backingPath = `M ${logoX - paddingOffset} ${logoY - paddingOffset} h ${logoTargetSize + paddingOffset * 2} v ${logoTargetSize + paddingOffset * 2} h -${logoTargetSize + paddingOffset * 2} Z`;
        }
        svg += `  <path d="${backingPath}" fill="${logoBgColor}" />\n`;

        // SVG Presets embedding
        if (logoType === "preset") {
          const preset = PRESET_LOGOS[presetLogo as keyof typeof PRESET_LOGOS];
          if (preset) {
            let logoSvgStr = preset.svg
              .replace(/fill="currentColor"/g, `fill="${preset.color || fgColor}"`)
              .replace("<svg", `<svg x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${logoTargetSize.toFixed(2)}" height="${logoTargetSize.toFixed(2)}"`);

            svg += `  ${logoSvgStr}\n`;
          }
        } else if (logoType === "custom" && customLogoFile) {
          // Embed Base64 image
          svg += `  <g>\n`;
          if (logoShape === SHAPE.CIRCLE) {
            svg += `    <clipPath id="logo-clip">\n      <circle cx="${size / 2}" cy="${size / 2}" r="${logoTargetSize / 2}" />\n    </clipPath>\n`;
            svg += `    <image href="${customLogoFile}" x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${logoTargetSize.toFixed(2)}" height="${logoTargetSize.toFixed(2)}" clip-path="url(#logo-clip)" />\n`;
          } else if (logoShape === SHAPE.ROUNDED) {
            svg += `    <clipPath id="logo-clip">\n      <rect x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${logoTargetSize.toFixed(2)}" height="${logoTargetSize.toFixed(2)}" rx="${(logoTargetSize * 0.2).toFixed(2)}" ry="${(logoTargetSize * 0.2).toFixed(2)}" />\n    </clipPath>\n`;
            svg += `    <image href="${customLogoFile}" x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${logoTargetSize.toFixed(2)}" height="${logoTargetSize.toFixed(2)}" clip-path="url(#logo-clip)" />\n`;
          } else {
            svg += `    <image href="${customLogoFile}" x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${logoTargetSize.toFixed(2)}" height="${logoTargetSize.toFixed(2)}" />\n`;
          }
          svg += `  </g>\n`;
        }
      }

      svg += `</svg>`;
      return svg;
    } catch (e) {
      console.error(e);
      return "";
    }
  };

  // Download QR Code as PNG
  const downloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Redraw at export resolution
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = qrSize;
    tempCanvas.height = qrSize;
    const tempCtx = tempCanvas.getContext("2d");

    // Copy drawing from high-res canvas
    if (!tempCtx) return;
    tempCtx.drawImage(canvas, 0, 0, qrSize, qrSize);

    const dataURL = tempCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `qrcode-${activeTab}-${qrSize}x${qrSize}.png`;
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download Scalable Vector Graphics (SVG)
  const downloadSVG = () => {
    const svgStr = generateSVGString();
    if (!svgStr) return;

    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `qrcode-${activeTab}.svg`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Copy SVG string markup to clipboard
  const copySVGMarkup = async () => {
    const svgStr = generateSVGString();
    if (!svgStr) { setCopyStatus("Enter content to create a QR code first."); return; }
    try {
      await navigator.clipboard.writeText(svgStr);
      setCopiedSVG(true);
      setCopyStatus("SVG markup copied to clipboard.");
      setTimeout(() => setCopiedSVG(false), 2000);
    } catch { setCopyStatus("Could not copy SVG markup. Try downloading the SVG instead."); }
  };

  const copyImage = () => {
    const canvas = canvasRef.current;
    if (!canvas || !getPayload()) { setCopyStatus("Enter content to create a QR code first."); return; }
    canvas.toBlob(async (blob) => {
      if (!blob) { setCopyStatus("Could not create the image. Try downloading the PNG instead."); return; }
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setCopyStatus("PNG image copied to clipboard.");
        setTimeout(() => setCopied(false), 2000);
      } catch { setCopyStatus("Could not copy the image in this browser. Try downloading the PNG instead."); }
    }, "image/png");
  };

  const INPUT_TABS = [
    { id: "url", name: "URL / Text", icon: LinkIcon },
    { id: "wifi", name: "Wi-Fi Network", icon: Wifi },
    { id: "vcard", name: "vCard Contact", icon: UserCheck },
    { id: "email", name: "Email Envelope", icon: Mail },
    { id: "sms", name: "SMS Message", icon: MessageSquare },
    { id: "phone", name: "Phone Number", icon: Phone }
  ];

  return (
    <Layout
      title="Interactive QR Code Hub"
      description="Create premium fully-customizable QR codes client-side with radial/linear color gradients, custom corner eyeboxes shapes, and adjustable brand logo inserts."
    >
      <div className="max-w-6xl mx-auto space-y-8 pb-16">
        <PageHeader title="QR Code Generator" description="Create customized QR codes with shape, color, and logo options entirely on your device." />

        {/* Input Format Selector Tabs */}
        <div className="flex overflow-x-auto gap-2 p-1.5 bg-slate-200/50 backdrop-blur rounded-2xl border border-slate-200/50 shrink-0 custom-scrollbar-horizontal scroll-smooth">
          {INPUT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <Button variant="segment" selected={active} aria-pressed={active}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className={`w-4.5 h-4.5 ${active ? "text-green-600" : "text-slate-400"}`} />
                {tab.name}
              </Button>
            );
          })}
        </div>

        {/* Main Work Area Splitter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Block - Controls & Options (8 Columns) */}
          <Card padding="lg" className="lg:col-span-7">
            {/* Customization Sub-Tabs */}
            <div className="flex border-b border-slate-100 pb-1 gap-6">
              {[
                { id: "content", name: "Content", icon: Sliders },
                { id: "style", name: "Shapes", icon: QrCode },
                { id: "color", name: "Colors", icon: Palette },
                { id: "logo", name: "Logo Overlays", icon: ImageIcon }
              ].map((opt) => {
                const Icon = opt.icon;
                const active = optionTab === opt.id;
                return (
                  <Button variant="tab" selected={active} aria-pressed={active}
                    key={opt.id}
                    onClick={() => setOptionTab(opt.id)}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.name}

                  </Button>
                );
              })}
            </div>

            {/* Sub-Tab Panels */}
            <div className="pt-2">
              <AnimatePresence mode="wait">
                {/* 1. CONTENT INPUTS PANEL */}
                {optionTab === "content" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    {activeTab === "url" && (
                      <Field label={<>
                          URL / Plain Text Payload
                        </>}>

                        <Textarea
                          aria-label="URL or text"
                          rows={4}
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          placeholder="Type or paste any URL (e.g. https://github.com) or custom text here..."
                          font="mono"
                        />
                      </Field>
                    )}

                    {activeTab === "wifi" && (
                      <Stack gap="md">
                        <Grid columns={2} gap="md">
                          <Field label={<>
                              Network SSID (Name)
                            </>}>

                            <Input
                              type="text"
                              value={wifiSSID}
                              onChange={(e) => setWifiSSID(e.target.value)}
                              placeholder="SSID Name"

                            />
                          </Field>
                          <Field label={<>
                              Security Type
                            </>}>

                            <Select
                              value={wifiSecurity}
                              onChange={(e) => setWifiSecurity(e.target.value)}

                            >
                              <option value="WPA">WPA / WPA2 (Recommended)</option>
                              <option value="WEP">WEP</option>
                              <option value="nopass">None (Open Network)</option>
                            </Select>
                          </Field>
                        </Grid>

                        {wifiSecurity !== "nopass" && (
                          <Field label={<>
                              Network Password
                            </>}>

                            <Input
                              type="password"
                              value={wifiPassword}
                              onChange={(e) => setWifiPassword(e.target.value)}
                              placeholder="Network Password"

                            />
                          </Field>
                        )}

                        <div className="flex items-center gap-2.5 pt-1">
                          <Input
                            type="checkbox"
                            id="wifi-hidden"
                            checked={wifiHidden}
                            onChange={(e) => setWifiHidden(e.target.checked)}

                          />
                          <Label htmlFor="wifi-hidden" >
                            This network SSID is hidden (not broadcasting)
                          </Label>
                        </div>
                      </Stack>
                    )}

                    {activeTab === "email" && (
                      <Stack gap="md">
                        <Field label={<>
                            Recipient Address
                          </>}>

                          <Input
                            type="email"
                            value={emailRecipient}
                            onChange={(e) => setEmailRecipient(e.target.value)}
                            placeholder="recipient@example.com"

                          />
                        </Field>
                        <Field label={<>
                            Email Subject
                          </>}>

                          <Input
                            type="text"
                            value={emailSubject}
                            onChange={(e) => setEmailSubject(e.target.value)}
                            placeholder="Hello from DevTools!"

                          />
                        </Field>
                        <Field label={<>
                            Message Body
                          </>}>

                          <Textarea
                            rows={3}
                            value={emailBody}
                            onChange={(e) => setEmailBody(e.target.value)}
                            placeholder="Write message content here..."

                          />
                        </Field>
                      </Stack>
                    )}

                    {activeTab === "phone" && (
                      <Field label={<>
                          Recipient Phone Number
                        </>}>

                        <Input
                          type="tel"
                          value={phoneNum}
                          onChange={(e) => setPhoneNum(e.target.value)}
                          placeholder="+855 12 345 678"

                        />
                      </Field>
                    )}

                    {activeTab === "sms" && (
                      <Stack gap="md">
                        <Field label={<>
                            Recipient Phone Number
                          </>}>

                          <Input
                            type="tel"
                            value={smsNum}
                            onChange={(e) => setSmsNum(e.target.value)}
                            placeholder="+855 12 345 678"

                          />
                        </Field>
                        <Field label={<>
                            SMS Message Text
                          </>}>

                          <Textarea
                            rows={3}
                            value={smsMessage}
                            onChange={(e) => setSmsMessage(e.target.value)}
                            placeholder="Type text message content..."

                          />
                        </Field>
                      </Stack>
                    )}

                    {activeTab === "vcard" && (
                      <Stack gap="md">
                        <Grid columns={2} gap="md">
                          <Field label={<>
                              First Name
                            </>}>

                            <Input
                              type="text"
                              value={vcardFirst}
                              onChange={(e) => setVcardFirst(e.target.value)}
                              placeholder="John"

                            />
                          </Field>
                          <Field label={<>
                              Last Name
                            </>}>

                            <Input
                              type="text"
                              value={vcardLast}
                              onChange={(e) => setVcardLast(e.target.value)}
                              placeholder="Doe"

                            />
                          </Field>
                        </Grid>

                        <Grid columns={2} gap="md">
                          <Field label={<>
                              Company / Organization
                            </>}>

                            <Input
                              type="text"
                              value={vcardOrg}
                              onChange={(e) => setVcardOrg(e.target.value)}
                              placeholder="Acme Corp"

                            />
                          </Field>
                          <Field label={<>
                              Job Title
                            </>}>

                            <Input
                              type="text"
                              value={vcardTitle}
                              onChange={(e) => setVcardTitle(e.target.value)}
                              placeholder="Software Architect"

                            />
                          </Field>
                        </Grid>

                        <Grid columns={2} gap="md">
                          <Field label={<>
                              Phone Number
                            </>}>

                            <Input
                              type="tel"
                              value={vcardPhone}
                              onChange={(e) => setVcardPhone(e.target.value)}
                              placeholder="+855 12 345 678"

                            />
                          </Field>
                          <Field label={<>
                              Email Address
                            </>}>

                            <Input
                              type="email"
                              value={vcardEmail}
                              onChange={(e) => setVcardEmail(e.target.value)}
                              placeholder="john.doe@example.com"

                            />
                          </Field>
                        </Grid>

                        <Field label={<>
                            Website URL
                          </>}>

                          <Input
                            type="url"
                            value={vcardUrl}
                            onChange={(e) => setVcardUrl(e.target.value)}
                            placeholder="https://example.com"

                          />
                        </Field>

                        <Field label={<>
                            Office Address
                          </>}>

                          <Input
                            type="text"
                            value={vcardAddress}
                            onChange={(e) => setVcardAddress(e.target.value)}
                            placeholder="Preah Monivong Blvd, Phnom Penh"

                          />
                        </Field>
                      </Stack>
                    )}
                  </motion.div>
                )}

                {/* 2. STYLE/SHAPES PANEL */}
                {optionTab === "style" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-6"
                  >
                    {/* Module Shape Config */}
                    <Stack gap="sm">
                      <Label >
                        Body Pixel Shape
                      </Label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: "square", name: "Squares", desc: "Classic block pixels" },
                          { id: "circle", name: "Circles", desc: "Trendy dotted grid" },
                          { id: "rounded", name: "Rounded", desc: "Smooth bubble shape" }
                        ].map((m) => (
                          <Button variant="option"
                            key={m.id}
                            onClick={() => setModuleShape(m.id)}
                            aria-pressed={moduleShape === m.id} align="start" direction="column">
                            <div className="font-semibold text-sm">{m.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
                          </Button>
                        ))}
                      </div>
                    </Stack>

                    {/* Eye Frame Shape Config */}
                    <Stack gap="sm">
                      <Label >
                        Eye Frame Shape (Outer Ring)
                      </Label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: "square", name: "Sharp Square", desc: "Standard alignment" },
                          { id: "rounded", name: "Smooth Rounded", desc: "Slight corner radius" },
                          { id: "circle", name: "Circular Ring", desc: "Perfect radial circle" }
                        ].map((ef) => (
                          <Button variant="option"
                            key={ef.id}
                            onClick={() => setEyeFrameShape(ef.id)}
                            aria-pressed={eyeFrameShape === ef.id} align="start" direction="column">
                            <div className="font-semibold text-sm">{ef.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{ef.desc}</div>
                          </Button>
                        ))}
                      </div>
                    </Stack>

                    {/* Eye Ball Shape Config */}
                    <Stack gap="sm">
                      <Label >
                        Eye Ball Shape (Inner Core)
                      </Label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: "square", name: "Sharp Square", desc: "Pure alignment block" },
                          { id: "rounded", name: "Soft Rounded", desc: "Gentle rounded ball" },
                          { id: "circle", name: "Circular Dot", desc: "Perfect inner circle" }
                        ].map((eb) => (
                          <Button variant="option"
                            key={eb.id}
                            onClick={() => setEyeBallShape(eb.id)}
                            aria-pressed={eyeBallShape === eb.id} align="start" direction="column">
                            <div className="font-semibold text-sm">{eb.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{eb.desc}</div>
                          </Button>
                        ))}
                      </div>
                    </Stack>

                    {/* Error Correction Level */}
                    <div className="space-y-2 border-t border-slate-100 pt-4">
                      <Toolbar >
                        <Label >
                          Error Correction Level
                          <span title="Higher level allows scanning even if the QR code is partially damaged or masked by logos"><Info className="w-3.5 h-3.5 text-slate-400" /></span>
                        </Label>
                        <span className="text-xs font-bold text-green-600 uppercase tracking-wider bg-lime-50 px-2 py-0.5 rounded-md">
                          {errorCorrection === "L" && "Low (7% recovery)"}
                          {errorCorrection === "M" && "Medium (15% recovery)"}
                          {errorCorrection === "Q" && "Quartile (25% recovery)"}
                          {errorCorrection === "H" && "High (30% recovery)"}
                        </span>
                      </Toolbar>
                      <div className="grid grid-cols-4 gap-2">
                        {([
                          { id: "L", name: "Level L" },
                          { id: "M", name: "Level M" },
                          { id: "Q", name: "Level Q" },
                          { id: "H", name: "Level H" }
                        ] as const).map((ec) => (
                          <Button variant="option"
                            key={ec.id}
                            onClick={() => setErrorCorrection(ec.id)}
                            aria-pressed={errorCorrection === ec.id}>
                            {ec.name}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. COLORS PANEL */}
                {optionTab === "color" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-6"
                  >
                    {/* Foreground Styling Types */}
                    <Stack gap="sm">
                      <Label >
                        Foreground Fill Type
                      </Label>
                      <Stack direction="row" gap="sm">
                        {[
                          { id: "solid", name: "Solid Color" },
                          { id: "gradient", name: "Linear/Radial Gradient" }
                        ].map((t) => (
                          <Button variant="option"
                            key={t.id}
                            onClick={() => setFgType(t.id)}
                            aria-pressed={fgType === t.id} grow>
                            {t.name}
                          </Button>
                        ))}
                      </Stack>
                    </Stack>

                    {/* Color Pickers */}
                    <div className="space-y-4 border-t border-slate-100 pt-4">
                      {fgType === "solid" ? (
                        <div className="space-y-1.5">
                          <Label >
                            Foreground Color
                          </Label>
                          <Stack direction="row" gap="sm" align="center">
                            <Input
                              type="color"
                              value={fgColor}
                              onChange={(e) => setFgColor(e.target.value)}

                            />
                            <Input
                              type="text"
                              value={fgColor}
                              onChange={(e) => setFgColor(e.target.value)}
                              placeholder="#000000"
                              font="mono" width="compact"
                            />
                          </Stack>
                        </div>
                      ) : (
                        <Stack gap="md">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label >
                                Gradient Start
                              </Label>
                              <Stack direction="row" gap="sm" align="center">
                                <Input
                                  type="color"
                                  value={fgColor}
                                  onChange={(e) => setFgColor(e.target.value)}

                                />
                                <Input
                                  type="text"
                                  value={fgColor}
                                  onChange={(e) => setFgColor(e.target.value)}
                                  font="mono" width="compact"
                                />
                              </Stack>
                            </div>
                            <div className="space-y-1.5">
                              <Label >
                                Gradient End
                              </Label>
                              <Stack direction="row" gap="sm" align="center">
                                <Input
                                  type="color"
                                  value={fgColor2}
                                  onChange={(e) => setFgColor2(e.target.value)}

                                />
                                <Input
                                  type="text"
                                  value={fgColor2}
                                  onChange={(e) => setFgColor2(e.target.value)}
                                  font="mono" width="compact"
                                />
                              </Stack>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <Field label={<>
                                Gradient Shape
                              </>}>

                              <Select
                                value={gradientType}
                                onChange={(e) => setGradientType(e.target.value)}

                              >
                                <option value="linear">Linear Gradient</option>
                                <option value="radial">Radial Circular</option>
                              </Select>
                            </Field>

                            {gradientType === "linear" && (
                              <div className="space-y-1.5">
                                <Toolbar >
                                  <Label >
                                    Angle
                                  </Label>
                                  <span className="text-xs text-green-600 font-semibold">{gradientAngle}°</span>
                                </Toolbar>
                                <Input
                                  type="range"
                                  min="0"
                                  max="360"
                                  value={gradientAngle}
                                  onChange={(e) => setGradientAngle(parseInt(e.target.value))}

                                />
                              </div>
                            )}
                          </div>
                        </Stack>
                      )}
                    </div>

                    {/* Background Color Config */}
                    <div className="space-y-4 border-t border-slate-100 pt-4">
                      <Toolbar >
                        <Label >
                          Background Styling
                        </Label>
                        <Stack direction="row" gap="sm" align="center">
                          <Input
                            type="checkbox"
                            id="bg-trans"
                            checked={bgTransparent}
                            onChange={(e) => setBgTransparent(e.target.checked)}

                          />
                          <Label htmlFor="bg-trans" >
                            Transparent Background
                          </Label>
                        </Stack>
                      </Toolbar>

                      {!bgTransparent && (
                        <Stack direction="row" gap="sm" align="center">
                          <Input
                            type="color"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}

                          />
                          <Input
                            type="text"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            placeholder="#ffffff"
                            font="mono" width="compact"
                          />
                        </Stack>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* 4. LOGO PANEL */}
                {optionTab === "logo" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-6"
                  >
                    {/* Logo Overlay Selector Types */}
                    <Stack gap="sm">
                      <Label >
                        Logo Center Mode
                      </Label>
                      <Stack direction="row" gap="sm">
                        {[
                          { id: "none", name: "No Logo" },
                          { id: "preset", name: "Brand Preset" },
                          { id: "custom", name: "Upload Image" }
                        ].map((m) => (
                          <Button variant="option"
                            key={m.id}
                            aria-pressed={logoType === m.id}
                            onClick={() => {
                              setLogoType(m.id);
                              if (m.id === "none") {
                                // Default to L if no logo is active to optimize scan density,
                                // default to H if logo is enabled to safeguard readability
                                setErrorCorrection("L");
                              } else {
                                setErrorCorrection("H");
                              }
                            }}
                            grow
                          >
                            {m.name}
                          </Button>
                        ))}
                      </Stack>
                    </Stack>

                    {/* Logo Details options */}
                    {logoType === "preset" && (
                      <div className="space-y-3 border-t border-slate-100 pt-4">
                        <Label >
                          Select Brand Preset
                        </Label>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                          {Object.entries(PRESET_LOGOS).map(([key, logo]) => {
                            const isSelected = presetLogo === key;
                            return (
                              <Button variant="option"
                                key={key}
                                onClick={() => setPresetLogo(key)}
                                aria-pressed={isSelected}
                                direction="column"
                              >
                                <span dangerouslySetInnerHTML={{ __html: logo.svg }} className="w-5 h-5 block shrink-0" />
                                <span className="text-[10px] font-semibold">{logo.name}</span>
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {logoType === "custom" && (
                      <div className="space-y-3 border-t border-slate-100 pt-4">
                        <Label >
                          Upload Custom Brand Asset (JPG/PNG)
                        </Label>
                        {customLogoFile ? (
                          <div className="flex items-center gap-4 p-3 border border-slate-200 bg-slate-50/50 rounded-2xl">
                            <img src={customLogoFile} alt="Preview Logo" className="w-12 h-12 object-cover rounded-xl border border-slate-200 bg-white shadow-sm" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-400 truncate">Asset ready for integration</p>
                              <Button variant="danger" size="xs" onClick={removeCustomLogo}>
                                Delete Asset
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Field label="Select image file" help="Use a square image up to 2MB.">
                            <Input type="file" accept="image/*" onChange={handleLogoUpload} />
                          </Field>
                        )}
                      </div>
                    )}

                    {logoType !== "none" && (
                      <div className="space-y-4 border-t border-slate-100 pt-4">
                        {/* Sizing Slider */}
                        <div className="space-y-1.5">
                          <Toolbar >
                            <Label >
                              Logo Dimension Ratio
                            </Label>
                            <span className="text-xs text-green-600 font-semibold">{logoSize}%</span>
                          </Toolbar>
                          <Input
                            type="range"
                            min="15"
                            max="30"
                            value={logoSize}
                            onChange={(e) => setLogoSize(parseInt(e.target.value))}

                          />
                        </div>

                        {/* Shape selectors */}
                        <div className="grid grid-cols-3 gap-2">
                          <Field label={<>
                              Logo Framing Shape
                            </>}>

                            <Select
                              value={logoShape}
                              onChange={(e) => setLogoShape(e.target.value)}

                            >
                              <option value="circle">Circular</option>
                              <option value="rounded">Rounded Box</option>
                              <option value="square">Sharp Square</option>
                            </Select>
                          </Field>
                          <Field label={<>
                              Frame Background
                            </>}>

                            <Input
                              type="color"
                              value={logoBgColor}
                              onChange={(e) => setLogoBgColor(e.target.value)}

                            />
                          </Field>
                          <div className="space-y-1">
                            <Label >
                              Clear Behind Pixels
                            </Label>
                            <div className="flex items-center h-8.5 pl-1.5">
                              <Input
                                type="checkbox"
                                id="logo-mask"
                                checked={logoMask}
                                onChange={(e) => setLogoMask(e.target.checked)}

                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>

          {/* Right Block - Live Rendering Box & Downloads (5 Columns) */}
          <Card padding="lg" className="lg:col-span-5">
            {/* Showroom visual frame with interactive glow */}
            <div className="relative group w-full flex items-center justify-center p-6 bg-slate-100/70 border border-slate-200/50 rounded-2xl overflow-hidden aspect-square">
              {/* Background gradient grid highlights */}
              <div className="absolute inset-0 z-0 bg-grid-slate-100 opacity-20 pointer-events-none" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-lime-500/10 blur-[60px] rounded-full group-hover:scale-125 transition-transform duration-700 pointer-events-none" />

              <div className="relative z-10 w-full max-w-[260px] aspect-square rounded-2xl bg-white p-4 shadow-xl border border-slate-200/30 group-hover:-translate-y-1 transition-all duration-300">
                <canvas ref={canvasRef} className="w-full h-full object-contain rounded-lg" />
                {loading && (
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center rounded-2xl">
                    <RefreshCw className="w-8 h-8 text-green-600 animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* Layout Options Controls */}
            <div className="w-full space-y-4">
              {/* Export Dimension Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <span>Export Resolution</span>
                  <span className="text-green-600 font-bold">{qrSize} × {qrSize} px</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[256, 512, 1024, 2048].map((size) => (
                    <Button variant="option"
                      key={size}
                      onClick={() => setQrSize(size)}
                            aria-pressed={qrSize === size}>
                      {size}px
                    </Button>
                  ))}
                </div>
              </div>

              {/* Action Buttons Panel */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="primary"
                  onClick={downloadPNG}
                >
                  <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                  Download PNG
                </Button>
                <Button variant="secondary"
                  onClick={downloadSVG}
                >
                  <Download className="w-4 h-4" />
                  Download SVG
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <Button variant="secondary"
                  onClick={copyImage}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied PNG!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      Copy PNG Image
                    </>
                  )}
                </Button>
                <Button variant="secondary"
                  onClick={copySVGMarkup}
                >
                  {copiedSVG ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied SVG!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      Copy SVG Markup
                    </>
                  )}
                </Button>
              </div>
              {copyStatus && <Alert>{copyStatus}</Alert>}
            </div>
          </Card>
        </div>

        <Grid columns={3}>
          <Panel title="Live rendering" icon={<Sparkles />} description="See shape, color, and size adjustments as you make them." />
          <Panel title="Gradient fills" icon={<Palette />} description="Use solid colors or linear and radial gradients." />
          <Panel title="Standard formats" icon={<UserCheck />} description="Create Wi-Fi, email, contact, and calendar QR payloads." />
        </Grid>
      </div>
    </Layout>
  );
}
