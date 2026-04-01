import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { useCallback, useEffect, useRef } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import "@xterm/xterm/css/xterm.css";

const legoTheme = {
  background: "#0F0F1A",
  foreground: "#E2E8F0",
  cursor: "#E3000B",
  cursorAccent: "#0F0F1A",
  selectionBackground: "#2D3A52",
  black: "#0F0F1A",
  red: "#E3000B",
  green: "#00852B",
  yellow: "#FFD700",
  blue: "#006CB7",
  magenta: "#8B5CF6",
  cyan: "#22D3EE",
  white: "#E2E8F0",
  brightBlack: "#64748B",
  brightRed: "#F87171",
  brightGreen: "#4ADE80",
  brightYellow: "#FDE047",
  brightBlue: "#60A5FA",
  brightMagenta: "#C084FC",
  brightCyan: "#67E8F9",
  brightWhite: "#F8FAFC",
};

export const useTerminal = (sessionId: string) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const { send, subscribe } = useWebSocket();

  const fitTerminal = useCallback(() => {
    const term = instanceRef.current;
    const fit = fitAddonRef.current;
    if (term && fit) {
      fit.fit();
      const dims = fit.proposeDimensions();
      if (dims?.cols && dims?.rows) {
        send({
          type: "session:resize",
          sessionId,
          cols: dims.cols,
          rows: dims.rows,
        });
      }
    }
  }, [send, sessionId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const term = new Terminal({
      cursorBlink: true,
      fontFamily: "var(--font-family-mono), monospace",
      fontSize: 13,
      theme: legoTheme,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(container);
    instanceRef.current = term;
    fitAddonRef.current = fit;

    requestAnimationFrame(() => {
      if (!container.clientWidth || !container.clientHeight) return;
      fit.fit();
      const dims = fit.proposeDimensions();
      if (dims?.cols && dims?.rows) {
        send({
          type: "session:resize",
          sessionId,
          cols: dims.cols,
          rows: dims.rows,
        });
      }
    });

    const d = term.onData((data) => {
      send({ type: "session:input", sessionId, data });
    });

    const unsubOut = subscribe("session:output", (msg) => {
      if (msg.type === "session:output" && msg.sessionId === sessionId) {
        term.write(msg.data);
      }
    });

    const unsubErr = subscribe("session:error", (msg) => {
      if (msg.type === "session:error" && msg.sessionId === sessionId) {
        term.write(`\r\n\x1b[31m${msg.error}\x1b[0m\r\n`);
      }
    });

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (!container.clientWidth || !container.clientHeight) return;
        fit.fit();
        const next = fit.proposeDimensions();
        if (next?.cols && next?.rows) {
          send({
            type: "session:resize",
            sessionId,
            cols: next.cols,
            rows: next.rows,
          });
        }
      }, 100);
    });
    ro.observe(container);

    const onWinResize = () => {
      fit.fit();
      const next = fit.proposeDimensions();
      if (next?.cols && next?.rows) {
        send({
          type: "session:resize",
          sessionId,
          cols: next.cols,
          rows: next.rows,
        });
      }
    };
    window.addEventListener("resize", onWinResize);

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener("resize", onWinResize);
      ro.disconnect();
      unsubOut();
      unsubErr();
      d.dispose();
      term.dispose();
      instanceRef.current = null;
      fitAddonRef.current = null;
    };
  }, [sessionId, send, subscribe]);

  return {
    terminalRef: containerRef,
    terminalInstance: instanceRef,
    fitTerminal,
  };
};
