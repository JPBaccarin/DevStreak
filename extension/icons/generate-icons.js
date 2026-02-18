/**
 * Script para gerar os ícones PNG da extensão DevStreak.
 * Execute com: node generate-icons.js
 * Requer: npm install canvas
 */

const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const tamanhos = [16, 32, 48, 128];

/**
 * Gera um ícone PNG no tamanho especificado.
 */
function gerarIcone(tamanho) {
  const canvas = createCanvas(tamanho, tamanho);
  const ctx = canvas.getContext("2d");

  // Fundo com cantos arredondados
  const raio = tamanho * 0.2;
  ctx.beginPath();
  ctx.moveTo(raio, 0);
  ctx.lineTo(tamanho - raio, 0);
  ctx.quadraticCurveTo(tamanho, 0, tamanho, raio);
  ctx.lineTo(tamanho, tamanho - raio);
  ctx.quadraticCurveTo(tamanho, tamanho, tamanho - raio, tamanho);
  ctx.lineTo(raio, tamanho);
  ctx.quadraticCurveTo(0, tamanho, 0, tamanho - raio);
  ctx.lineTo(0, raio);
  ctx.quadraticCurveTo(0, 0, raio, 0);
  ctx.closePath();

  // Gradiente de fundo escuro
  const gradFundo = ctx.createLinearGradient(0, 0, tamanho, tamanho);
  gradFundo.addColorStop(0, "#1a1f2e");
  gradFundo.addColorStop(1, "#0f1219");
  ctx.fillStyle = gradFundo;
  ctx.fill();

  // Ícone de código (</>) em laranja
  const escala = tamanho / 48;
  const cx = tamanho / 2;
  const cy = tamanho / 2;

  ctx.strokeStyle = "#e07b39";
  ctx.lineWidth = 2.5 * escala;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Chevron direito: >
  const offset = 8 * escala;
  const altura = 7 * escala;

  ctx.beginPath();
  ctx.moveTo(cx + offset, cy - altura);
  ctx.lineTo(cx + offset + altura, cy);
  ctx.lineTo(cx + offset, cy + altura);
  ctx.stroke();

  // Chevron esquerdo: <
  ctx.beginPath();
  ctx.moveTo(cx - offset, cy - altura);
  ctx.lineTo(cx - offset - altura, cy);
  ctx.lineTo(cx - offset, cy + altura);
  ctx.stroke();

  // Salva o arquivo PNG
  const buffer = canvas.toBuffer("image/png");
  const caminho = path.join(__dirname, `icon${tamanho}.png`);
  fs.writeFileSync(caminho, buffer);
  console.log(`✅ Gerado: icon${tamanho}.png`);
}

// Gera todos os tamanhos
tamanhos.forEach(gerarIcone);
console.log("\n🎉 Todos os ícones foram gerados com sucesso!");
