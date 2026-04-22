# Plano de Testes — IA Embarcada em Hardware de Borda

> **Status:** Em elaboração  
> **Versão:** 0.1  
> **Equipe:** Hardware + Software  
> **Última atualização:** Março de 2026

---

## Sumário

1. [Contexto e Objetivo](#1-contexto-e-objetivo)
2. [Hardwares do Projeto](#2-hardwares-do-projeto)
3. [Domínios de Aplicação](#3-domínios-de-aplicação)
4. [Métricas de Avaliação](#4-métricas-de-avaliação)
5. [Plano de Testes por Plataforma](#5-plano-de-testes-por-plataforma)
6. [Estrutura dos Scripts e Pipeline de Testes](#6-estrutura-dos-scripts-e-pipeline-de-testes)
7. [Modelos Utilizados nos Testes](#7-modelos-utilizados-nos-testes)
8. [Pendências e Decisões em Aberto](#8-pendências-e-decisões-em-aberto)

---

## 1. Contexto e Objetivo

Este documento descreve o planejamento dos testes de estresse e benchmarking de hardware para execução de modelos de Inteligência Artificial em sistemas embarcados de borda (*edge AI*).

O projeto envolve dois times:

- **Time de Hardware** — responsável pela seleção, configuração e testes das plataformas físicas.
- **Time de Software** — responsável pelo treinamento, otimização e entrega dos modelos de IA.

### Objetivo dos testes

Avaliar o desempenho de cada plataforma de hardware nos três domínios de aplicação do projeto — Visão Computacional, Processamento de Áudio e Small Language Models (SLM) — coletando métricas de tempo de inferência, consumo de recursos, temperatura e eficiência energética.

Os resultados vão fundamentar a decisão de qual hardware usar em cada contexto de aplicação.

### Premissas

- Os hardwares **ainda não chegaram**. Os scripts e a estrutura de testes estão sendo preparados com antecedência.
- Os modelos definitivos ainda não foram entregues pelo time de software. Enquanto isso, serão usados **modelos públicos placeholder** (ver [Seção 7](#7-modelos-utilizados-nos-testes)).
- Quando os modelos reais chegarem, apenas o arquivo do modelo é trocado — os scripts de teste permanecem os mesmos.

---

## 2. Hardwares do Projeto

### 2.1 Single-Board Computers (SBCs)

| Plataforma | CPU | Acelerador IA | RAM | Frameworks | Consumo | Preço (BR) |
|---|---|---|---|---|---|---|
| Raspberry Pi 5 | ARM Cortex-A76 Quad-core 2.4 GHz | Nenhum nativo (externo via HAT+) | até 16 GB LPDDR4X | TF Lite, ONNX, PyTorch | 5–12 W | R$ 800–1.800 |
| Jetson Orin Nano (8GB) | ARM Cortex-A78AE | GPU Ampere — até 67 TOPS | 8 GB LPDDR5 | TF, PyTorch, ONNX, TensorRT | 7–15 W | R$ 3.300–4.000 |
| Jetson Nano (4GB B01) | ARM Cortex-A57 Quad-core | GPU Maxwell — <1 TOPS | 4 GB LPDDR4 | TF, PyTorch, ONNX | 5–10 W | R$ 1.600–2.200 |
| Orange Pi 5 Plus | ARM Cortex-A76/A55 Octa-core | NPU Rockchip — 6 TOPS | até 32 GB LPDDR4X | TF Lite, ONNX, PyTorch* | 5–15 W | R$ 1.300–2.000 |
| Google Coral Dev Board | ARM Cortex-A53 Quad-core | Edge TPU — 4 TOPS (INT8) | 1 GB LPDDR4 | TF Lite (Edge TPU) | 2–4 W | R$ 1.200–2.100 |

### 2.2 Plataforma de Referência

| Plataforma | CPU | GPU | RAM | Frameworks | Consumo |
|---|---|---|---|---|---|
| CEIA Core MiniPC | Intel Core i5-8500T (6 núcleos) | NVIDIA RTX 3050 6GB GDDR6 | 16 GB (até 64 GB) | TF, PyTorch, ONNX, OpenVINO | 100–250 W |

> O MiniPC **não é plataforma de produção**. Serve como **baseline de alto desempenho** para comparação com as SBCs.

### 2.3 Microcontrolador

| Plataforma | Arquitetura | RAM | Acelerador | Frameworks | Consumo |
|---|---|---|---|---|---|
| ESP32-S3 | Xtensa LX7 Dual-core 240 MHz | ~512 KB SRAM / até 8 MB PSRAM | Nenhum dedicado | TF Lite Micro, Edge Impulse | miliwatts |

### 2.4 Aceleradores Externos

| Acelerador | Interface | Desempenho | Precisão | Indicação | Preço (BR) |
|---|---|---|---|---|---|
| Hailo-8 | PCIe via HAT+ (RPi 5) | 26 TOPS | INT8 | Visão computacional avançada | R$ 1.300–1.500 |
| Hailo-8L | PCIe via HAT+ (RPi 5) | 13 TOPS | INT8 | Edge com restrição de potência | R$ 700–900 |
| Coral USB Accelerator | USB 3.0 | 4 TOPS | INT8 | Aplicações leves, prototipagem | R$ 800–1.400 |
| Coral M.2 Accelerator | PCIe (M.2) | 4 TOPS | INT8 | Edge dedicado, maior banda | R$ 300–700 |

---

## 3. Domínios de Aplicação

Cada plataforma foi alocada em um ou mais domínios com base em sua capacidade computacional.

### 3.1 Visão Computacional

Requer alto paralelismo e aceleração matricial. Plataformas indicadas:

- Raspberry Pi 5 + Hailo-8 ou Hailo-8L
- Jetson Orin Nano (GPU Ampere — principal candidato)
- Jetson Nano (prototipagem / IA básica)
- Orange Pi 5 Plus (NPU integrada)
- Google Coral Dev Board (modelos leves e quantizados)
- Coral USB (acelerador externo em qualquer SBC)
- CEIA Core MiniPC (**baseline**)

### 3.2 Processamento de Áudio (ASR, Wake Word, Classificação)

Menor complexidade computacional que visão. Plataformas indicadas:

- ESP32-S3 (wake word / TinyML de baixíssimo consumo)
- Raspberry Pi 5 (pipelines de áudio via CPU)
- Jetson Orin Nano (redes neurais profundas de áudio)
- CEIA Core MiniPC (**baseline** — GPU e CPU)

### 3.3 Small Language Models (SLM)

Demanda maior memória e capacidade de processamento. Plataformas indicadas:

- Jetson Orin Nano (8 GB RAM — principal candidato)
- Orange Pi 5 Plus (até 32 GB RAM — modelos compactos)
- Raspberry Pi 5 + AI HAT+ (experimental)
- CEIA Core MiniPC (**baseline**)

---

## 4. Métricas de Avaliação

### 4.1 Métricas universais (todas as plataformas)

| Métrica | Descrição | Ferramenta |
|---|---|---|
| Latência de inferência (ms) | Tempo de uma única inferência | `time.perf_counter()` |
| Throughput (inf/s) | Inferências por segundo em carga contínua | calculado via loop |
| Uso de RAM (MB) | Memória consumida durante inferência | `psutil` |
| Uso de CPU (%) | Carga média dos núcleos durante o teste | `psutil` |
| Temperatura (°C) | Temperatura do SoC/CPU durante carga | `/sys/class/thermal` (Linux) |

### 4.2 Métricas específicas por plataforma

| Plataforma | Métrica adicional | Ferramenta |
|---|---|---|
| Jetson Orin Nano / Nano | Uso de GPU (%), memória GPU | `tegrastats` / `jtop` |
| Orange Pi 5 Plus | Uso de NPU (%) | `rknpu` / ferramentas Rockchip |
| Coral Dev Board | Ocupação do Edge TPU | PyCoral API |
| CEIA MiniPC | Uso de GPU CUDA, VRAM | `nvidia-smi` / `pynvml` |
| ESP32-S3 | Uso de memória heap, tempo de resposta | Arduino Serial Monitor / ESP-IDF |

### 4.3 Métricas de eficiência energética

> ⚠️ Requer hardware externo (medidor USB ou wattímetro). A ser confirmado com o time.

| Métrica | Descrição |
|---|---|
| Consumo em idle (W) | Consumo sem carga |
| Consumo em inferência (W) | Pico de consumo durante inferência |
| Eficiência (inf/J) | Inferências por joule — métrica de eficiência |

### 4.4 Formato de saída dos testes

Todos os testes devem gerar um arquivo `.csv` com o seguinte esquema mínimo:

```
timestamp, plataforma, dominio, modelo, num_inferencias, latencia_media_ms,
latencia_min_ms, latencia_max_ms, throughput_inf_s, ram_mb, cpu_pct,
temperatura_c, acelerador_usado, observacoes
```

---

## 5. Plano de Testes por Plataforma

### 5.1 CEIA Core MiniPC (Baseline)

**Domínios:** Visão, Áudio, SLM

| Teste | Descrição | Status |
|---|---|---|
| Inferência GPU (CUDA) | Rodar modelo com RTX 3050 via ONNX/PyTorch | ⬜ Pendente |
| Inferência CPU only | Forçar uso exclusivo do i5-8500T | ⬜ Pendente |
| Estresse sustentado | Loop contínuo por 30 min, monitorar throttling | ⬜ Pendente |
| Pipeline completa de áudio | Pré-processamento + inferência + latência total | ⬜ Pendente |
| SLM — geração de tokens | Tokens/segundo, uso de VRAM, latência first token | ⬜ Pendente |

---

### 5.2 Raspberry Pi 5

**Domínios:** Visão (com Hailo), Áudio, SLM (experimental com AI HAT+)

| Teste | Descrição | Status |
|---|---|---|
| Inferência CPU (sem acelerador) | Baseline da própria placa | ⬜ Pendente |
| Inferência com Hailo-8 | Via HAT+ / PCIe — 26 TOPS | ⬜ Pendente |
| Inferência com Hailo-8L | Via HAT+ / PCIe — 13 TOPS | ⬜ Pendente |
| Inferência com Coral USB | Acelerador externo — 4 TOPS | ⬜ Pendente |
| Pipeline de áudio (CPU) | ASR / wake word sem acelerador | ⬜ Pendente |
| Estresse térmico | Temperatura sob carga contínua (com e sem cooler) | ⬜ Pendente |

---

### 5.3 Jetson Orin Nano (8GB)

**Domínios:** Visão, Áudio, SLM

| Teste | Descrição | Status |
|---|---|---|
| Inferência GPU (TensorRT) | Modelo otimizado com TensorRT | ⬜ Pendente |
| Inferência GPU (PyTorch) | Sem otimização TensorRT | ⬜ Pendente |
| Monitoramento `tegrastats` | CPU, GPU, RAM, temperatura simultâneos | ⬜ Pendente |
| SLM — inferência local | Throughput tokens/s, latência | ⬜ Pendente |
| Estresse sustentado 30 min | Verificar throttling térmico | ⬜ Pendente |

---

### 5.4 Jetson Nano (4GB B01)

**Domínios:** Visão (prototipagem), comparação com Orin Nano

| Teste | Descrição | Status |
|---|---|---|
| Inferência GPU (Maxwell) | Comparar diretamente com Orin Nano | ⬜ Pendente |
| Limite de modelos | Identificar tamanho máximo de modelo viável | ⬜ Pendente |
| Estresse térmico | Maxwell aquece mais — verificar throttling | ⬜ Pendente |

---

### 5.5 Orange Pi 5 Plus

**Domínios:** Visão (NPU), SLM

| Teste | Descrição | Status |
|---|---|---|
| Inferência CPU (sem NPU) | Baseline da placa | ⬜ Pendente |
| Inferência NPU (RKNN) | Via biblioteca Rockchip RKNN Toolkit | ⬜ Pendente |
| SLM com 32 GB RAM | Modelos maiores que nas outras SBCs | ⬜ Pendente |
| Comparação NPU vs CPU | Ganho real da NPU na prática | ⬜ Pendente |

---

### 5.6 Google Coral Dev Board

**Domínios:** Visão (modelos leves e quantizados)

| Teste | Descrição | Status |
|---|---|---|
| Inferência Edge TPU | Modelos TFLite quantizados INT8 | ⬜ Pendente |
| Limite de modelo (1 GB RAM) | Identificar tamanho máximo viável | ⬜ Pendente |
| Eficiência energética | Inferências por watt (2–4 W esperados) | ⬜ Pendente |

---

### 5.7 ESP32-S3

**Domínio:** Áudio (wake word / TinyML)

| Teste | Descrição | Status |
|---|---|---|
| Wake word detection | Latência de detecção, taxa de acerto | ⬜ Pendente |
| Classificação de áudio simples | Modelo TFLite Micro | ⬜ Pendente |
| Uso de memória heap | Verificar se modelo cabe na SRAM/PSRAM | ⬜ Pendente |
| Consumo energético (mW) | Medir com multímetro ou power profiler | ⬜ Pendente |

---

## 6. Estrutura dos Scripts e Pipeline de Testes

### 6.1 Conceito de pipeline

Uma **pipeline de teste** é uma sequência automatizada de etapas que roda sem intervenção manual:

```
[Carregar modelo] → [Aquecer (warm-up)] → [Loop de inferências] → [Coletar métricas] → [Salvar CSV] → [Gerar relatório]
```

Cada plataforma terá sua versão do script, mas todos compartilham a mesma estrutura base e produzem o mesmo formato de saída (CSV), facilitando comparação entre plataformas.

### 6.2 Estrutura de pastas do projeto

```
ia-embarcada-testes/
│
├── docs/
│   └── plano_testes_ia_embarcada.md        ← este documento
│
├── modelos/
│   ├── placeholder/                         ← modelos públicos para validação
│   │   ├── mobilenet_v2.tflite
│   │   ├── whisper_tiny.onnx
│   │   └── tinyllama.gguf
│   └── producao/                            ← modelos entregues pelo time de software
│       └── (a preencher)
│
├── scripts/
│   ├── base_benchmark.py                    ← script base (CPU genérico)
│   ├── benchmark_jetson.py                  ← variante com tegrastats + TensorRT
│   ├── benchmark_coral.py                   ← variante com PyCoral API
│   ├── benchmark_orange_npu.py              ← variante com RKNN Toolkit
│   ├── benchmark_rpi5_hailo.py              ← variante com Hailo SDK
│   └── benchmark_esp32/                     ← firmware Arduino/ESP-IDF
│
├── resultados/
│   ├── rpi5/
│   ├── jetson_orin/
│   ├── jetson_nano/
│   ├── orange_pi/
│   ├── coral/
│   ├── minipc/
│   └── esp32/
│
└── relatorios/
    └── comparativo_geral.csv
```

### 6.3 Script base (esboço)

> A ser desenvolvido. Estrutura planejada:

```python
# base_benchmark.py
# Parâmetros: --modelo, --dominio, --n_inferencias, --plataforma, --acelerador

import time, psutil, csv, argparse

def warmup(modelo, n=10): ...
def rodar_inferencias(modelo, n=100): ...
def coletar_metricas(): ...   # psutil CPU, RAM, temperatura
def salvar_csv(metricas, path): ...

if __name__ == "__main__":
    # parse args → carregar modelo → warmup → loop → salvar CSV
    ...
```

### 6.4 Sobre Docker / Containers

> ⚠️ A ser aprofundado em etapa posterior.

Docker é uma forma de empacotar o ambiente de execução (Python + bibliotecas + modelo) dentro de um "container" — uma caixa isolada que roda igual em qualquer máquina. No contexto deste projeto:

- **Útil para** o MiniPC e possivelmente para as Jetsons (NVIDIA oferece imagens Docker com CUDA/TensorRT prontas).
- **Limitado para** SBCs ARM como Raspberry Pi e Orange Pi — Docker funciona, mas algumas bibliotecas de acelerador (ex: RKNN, Hailo SDK) precisam de acesso direto ao hardware e têm suporte mais complicado em containers.
- **Não se aplica** ao ESP32-S3 (microcontrolador, sem sistema operacional padrão).

A decisão de usar ou não Docker por plataforma será tomada quando os hardwares chegarem.

---

## 7. Modelos Utilizados nos Testes

### 7.1 Modelos placeholder (fase atual)

Usados para validar os scripts antes dos modelos de produção estarem prontos.

| Domínio | Modelo | Formato | Tamanho | Fonte |
|---|---|---|---|---|
| Visão | MobileNetV2 | TFLite / ONNX | ~14 MB | TF Model Garden |
| Visão (quantizado) | MobileNetV2 INT8 | TFLite | ~4 MB | TF Model Garden |
| Áudio — classificação | YAMNet | TFLite | ~3 MB | TF Hub |
| Áudio — ASR | Whisper tiny | ONNX / faster-whisper | ~150 MB | OpenAI |
| Áudio — wake word | Hey Snips | TFLite Micro | <1 MB | Snips / Hugging Face |
| SLM | TinyLlama 1.1B | GGUF (Q4) | ~700 MB | Hugging Face |

### 7.2 Modelos de produção (time de software)

> A preencher quando o time de software entregar.

| Domínio | Modelo | Formato | Tamanho | Observações |
|---|---|---|---|---|
| Visão | — | — | — | — |
| Áudio | — | — | — | — |
| SLM | — | — | — | — |

---

## 8. Pendências e Decisões em Aberto

| # | Pendência | Responsável | Prazo |
|---|---|---|---|
| 1 | Confirmar quais modelos o time de software vai entregar e em qual formato | Time de Software | — |
| 2 | Definir se usaremos Docker nas Jetsons | Time de Hardware | — |
| 3 | Definir ferramenta de medição de consumo energético (wattímetro / medidor USB) | Time de Hardware | — |
| 4 | Confirmar versão de RAM dos hardwares que serão adquiridos (ex: RPi 5 8GB ou 16GB) | Gestão do projeto | — |
| 5 | Definir duração padrão dos testes de estresse (proposta: 30 minutos) | Time de Hardware | — |
| 6 | Confirmar se Coral Dev Board virá com acelerador USB ou M.2 | Gestão do projeto | — |
| 7 | Avaliar uso do Hailo-10H (AI HAT+ 2, lançado jan/2026) para SLMs na RPi 5 | Time de Hardware | — |

---

*Documento mantido pelo time de hardware. Contribuições do time de software são bem-vindas nas seções 7 e 8.*
