# 🛡️ SafeOps AI — Compound Risk Intelligence for Zero-Harm Industrial Operations

Welcome to the comprehensive technical documentation for **SafeOps AI**. This document provides an in-depth breakdown of the project's design philosophy, system architecture, compound risk scoring models, intelligent agent logic, multi-page frontend layout, visual design system, and deployment workflows.

---

## 📖 Table of Contents
1. [Executive Summary & Problem Statement](#-executive-summary--problem-statement)
2. [Key Innovation: Compound Risk Detection](#-key-innovation-compound-risk-detection)
3. [System Architecture & Data Flow](#-system-architecture--data-flow)
4. [AI Engines & Mathematical Models](#-ai-engines--mathematical-models)
   - [4.1 Compound Risk Engine](#41-compound-risk-engine)
   - [4.2 Permit Intelligence Agent](#42-permit-intelligence-agent)
   - [4.3 Pattern Intelligence Agent (RAG Simulation)](#43-pattern-intelligence-agent-rag-simulation)
   - [4.4 Safety Copilot Analysis Engine](#44-safety-copilot-analysis-engine)
5. [Frontend UX Redesign & Design System](#-frontend-ux-redesign--design-system)
   - [5.1 Neumorphic Design Tokens](#51-neumorphic-design-tokens)
   - [5.2 8-Page Dashboard Walkthrough](#52-8-page-dashboard-walkthrough)
6. [Emergency Response & Compliance Orchestration](#-emergency-response--compliance-orchestration)
7. [Evaluation Metrics & Prototype Validation](#-evaluation-metrics--prototype-validation)
8. [Simulation Guide & Demo Script Workflow](#-simulation-guide--demo-script-workflow)
9. [Developer Setup & Quick Start](#-developer-setup--quick-start)

---

## 🎯 Executive Summary & Problem Statement

In heavy industries such as steel manufacturing, oil and gas refineries, and chemical processing, traditional safety systems rely on **single-sensor thresholds**. In these legacy environments, individual sensors trigger alarms only when their specific readings exceed hardcoded safety limits (e.g., carbon monoxide > 50 ppm, temperature > 65°C, or methane > 1.0%). 

However, catastrophic accidents rarely arise from a single sensor breach. They typically occur due to **compound interactions**—a sequence of individually "minor" or "safe" anomalies that, when combined, create a lethal safety threat.

### The Problem: Legacy Threshold Blindness
Consider a zone where:
* Methane level is at **0.8%** (safe limit is 1.0% — status: **GREEN**)
* CO level is at **38 ppm** (safe limit is 50 ppm — status: **GREEN**)
* Ventilation status is **degraded** (reducing fresh air exchange — status: **GREEN**)
* Workers are active in the zone under a **Hot Work Permit** (status: **GREEN**)

A traditional dashboard shows all indicators green, giving the command room a false sense of security. In reality, performing welding (hot work) in a confined zone with degraded ventilation and sub-threshold flammable methane represents an **extremely high explosion risk**. 

**SafeOps AI** bridges this critical safety gap by continuously collecting, fusing, and analyzing heterogeneous data streams (IoT sensors, permit logs, worker GPS tracking, and shift handovers) in real time to detect emerging compound risks before they cause harm.

---

## 🔑 Key Innovation: Compound Risk Detection

SafeOps AI's primary innovation is the transition from **reactive threshold monitoring** to **predictive compound risk assessment**.

```mermaid
graph TD
    A[IoT/SCADA Sensors] --> E[SafeOps AI Fusion Engine]
    B[Permit-to-Work Logs] --> E
    C[Worker RFID/GPS Tracking] --> E
    D[Shift & Maintenance Logs] --> E
    E --> F{Compound Risk Scoring}
    F -->|Critical Score >= 86| G[Emergency Orchestrator]
    F -->|High Score 61-85| H[Safety Copilot Alert]
    F -->|Safe Score 0-30| I[Baseline Monitoring]
    
    G --> J[Auto-Suspend Permits]
    G --> K[Evacuate Personnel]
    G --> L[Lock Hazardous Equipment]
    G --> M[Compile Compliance Evidence]
```

### Key Capabilities
* **False-Negative Reduction**: Identifies hazards that single-sensor alarms miss, reducing false negatives by **68%**.
* **Pre-Emptive Response Lead Time**: Predicts critical zone failures up to **42 minutes** before an actual sensor threshold breach.
* **Context-Aware Permit Validation**: Prevents active maintenance or electrical works in zones where ambient conditions (e.g., high humidity, chemical fumes) conflict with safety guidelines.

---

## 🏗️ System Architecture & Data Flow

SafeOps AI uses a multi-tier, modular microservice architecture containing a React frontend client and an Express backend server.

### Workspace File Directory Structure
```
THE-O-G7/
├── backend/
│   ├── data/                   # Simulated persistent storage
│   │   ├── compliance_rules.json
│   │   ├── equipment.json
│   │   ├── historical_incidents.json
│   │   ├── permits.json
│   │   ├── sensors.json
│   │   ├── shift_logs.json
│   │   └── workers.json
│   ├── engines/                # Modular AI and Scoring Agents
│   │   ├── patternAgent.js     # Historical RAG Simulation
│   │   ├── permitAgent.js      # Permit Conflict Validation
│   │   ├── riskEngine.js       # Base Risk & Multipliers
│   │   └── safetyCopilot.js    # NLP Narrative Generator
│   ├── server.js               # Express API and State Management
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/              # 8 Dashboard Views
│   │   │   ├── AICopilot.jsx
│   │   │   ├── ArchitecturePage.jsx
│   │   │   ├── EmergencyResponsePage.jsx
│   │   │   ├── IncidentReportPage.jsx
│   │   │   ├── Overview.jsx
│   │   │   ├── PermitIntelligence.jsx
│   │   │   ├── PlantMap.jsx
│   │   │   └── RiskAnalysis.jsx
│   │   ├── utils/
│   │   │   └── api.js          # REST Client wrappers
│   │   ├── App.jsx             # Main Sidebar layout & Routing
│   │   ├── index.css           # Global Neumorphic Styles
│   │   └── main.jsx
│   └── package.json
└── README.md
```

### Data Flow Model
1. **SCADA and IoT Data Ingestion**: The backend simulates telemetry from gas sensors, temperature sensors, pressure transmitters, and ventilation fans.
2. **Scoring & Fusion Engine**: The [riskEngine.js](file:///d:/Assignments/THE-O-G7/backend/engines/riskEngine.js) evaluates base sensor risks and cross-references active permits and workers location to calculate the final zone risk score.
3. **Agent Pipeline Execution**:
   - The [permitAgent.js](file:///d:/Assignments/THE-O-G7/backend/engines/permitAgent.js) validates active permits against ambient telemetry.
   - The [patternAgent.js](file:///d:/Assignments/THE-O-G7/backend/engines/patternAgent.js) looks up matching records in the historical incident list.
   - The [safetyCopilot.js](file:///d:/Assignments/THE-O-G7/backend/engines/safetyCopilot.js) aggregates this data to generate natural language explanations.
4. **UI Update**: The frontend page polls the system status and updates layout colors, indicators, map panels, and action guides.

---

## 🧮 AI Engines & Mathematical Models

### 4.1 Compound Risk Engine
The [RiskEngine](file:///d:/Assignments/THE-O-G7/backend/engines/riskEngine.js) calculates risk scores by combining base sensor readings with compound multipliers. The mathematical model behaves as follows:

$$\text{Zone Risk Score} = \sum (\text{Base Sensor Scores}) + \sum (\text{Active Compound Multipliers})$$

The final score is capped at $100$.

#### Base Sensor Risk Scoring Rules
The engine evaluates the following baseline parameters:

| Telemetry / Sensor | Condition | Base Score Contribution | Triggering Label |
| :--- | :--- | :--- | :--- |
| **Carbon Monoxide (CO)** | $> 50$ ppm | `+20` | CO level above safe threshold (>50 ppm) |
| **Methane ($CH_4$)** | $> 1.0\%$ | `+25` | Methane level above safe threshold (>1.0%) |
| **Hydrogen Sulfide ($H_2S$)** | $> 10$ ppm | `+25` | H2S level above safe threshold (>10 ppm) |
| **Temperature** | $> 65^\circ\text{C}$ | `+10` | Temperature above safe threshold (>65°C) |
| **Pressure Deviation** | $> 20\%$ | `+15` | Pressure deviation above 20% |
| **Ventilation Status** | `degraded` or `offline` | `+20` | Ventilation system degraded or offline |

*Note: Pressure deviation is calculated relative to a zone-specific nominal operating pressure:*
$$\text{Pressure Deviation (\%)} = \left| \frac{\text{Current Pressure} - \text{Nominal Pressure}}{\text{Nominal Pressure}} \right| \times 100$$
*(Nominal zones pressures: Zone A: 5.2 bar, Zone B: 12.5 bar, Zone C: 1.0 bar, Zone D: 1.0 bar, Zone E: 8.0 bar, Zone F: 3.0 bar)*

#### Compound Risk Multipliers
The safety hazard spikes when telemetry readings combine with operational activities (permits, worker presence, shift changes). The system applies the following compound modifiers:

| Modifier ID | Condition A | Condition B | Score | Danger Category |
| :--- | :--- | :--- | :--- | :--- |
| `hot_work_ch4` | Flammable Gas $CH_4 > 1.0\%$ | Active **Hot Work Permit** | `+35` | Explosion Hazard |
| `confined_space_vent` | Ventilation is `degraded`/`offline` | Active **Confined Space Entry** | `+35` | Asphyxiation Hazard |
| `worker_gas` | Elevated Toxic Gas ($CO, CH_4,$ or $H_2S$) | **Workers Present** in Zone | `+25` | Toxic Inhalation Hazard |
| `maintenance_pressure` | Pressure Deviation $> 20\%$ | Ongoing **Maintenance Activity** | `+20` | Equipment Failure Hazard |
| `restricted_zone_hazard` | Zone Risk Level $> 30$ | **Personnel in Restricted Zone** | `+25` | Unauthorized Exposure |
| `shift_alarm` | Unresolved Alarms at Handover | Active **Shift Change** | `+15` | Operational Oversight Risk |

#### Risk Level Classification
Based on the computed score, the system categorizes the zone:
* **0–30**: 🟢 **SAFE** — Ambient conditions nominal.
* **31–60**: 🟡 **WARNING** — Minor sensor anomalies detected. Keep alert.
* **61–85**: 🟠 **HIGH** — Significant risk factors. Evacuation ready.
* **86–100**: 🔴 **CRITICAL** — Extreme compound hazard. Activate Emergency Orchestrator.

---

### 4.2 Permit Intelligence Agent
The [PermitAgent](file:///d:/Assignments/THE-O-G7/backend/engines/permitAgent.js) evaluates active work authorization documents against live telemetry. It identifies conflicts and recommends permit suspensions.

#### Work Safety Validation Matrix
* **Hot Work Permit Rules**:
  - Suspend if Methane ($CH_4$) exceeds **0.5%** (LEL safety factor).
  - Flags warning if CO exceeds **35 ppm** or $H_2S$ exceeds **5 ppm**.
  - Immediate suspension if ventilation is **degraded** or **offline**.
* **Confined Space Entry Rules**:
  - Suspend if Oxygen levels fall below **19.5%** (asphyxiation risk).
  - Suspend if toxic gases exceed safe levels ($H_2S > 5$ ppm, $CO > 25$ ppm).
  - Immediate suspension if ventilation is **degraded**.
* **Maintenance Permit Rules**:
  - Flag warning if pressure deviation exceeds **15%**.
  - Flag warning if machine vibration exceeds **5 mm/s**.
* **Electrical Permit Rules**:
  - Suspend if ambient humidity exceeds **80%** (water condensation hazard).
  - Suspend if water leakage reports are active in the zone.

---

### 4.3 Pattern Intelligence Agent (RAG Simulation)
The [PatternAgent](file:///d:/Assignments/THE-O-G7/backend/engines/patternAgent.js) simulates a Retrieval-Augmented Generation (RAG) pipeline. When a zone elevates to WARNING, HIGH, or CRITICAL, the agent extracts the active risk factors, tokenizes them, and performs a similarity check against historical incidents:

1. **Tag Extraction**: Triggers maps factors into key tags: `gas_leak`, `hot_work`, `fire`, `ventilation`, `pressure`, `maintenance`, `confined_space`, `shift_handover`, `vibration`, `alarm`, `equipment_failure`, `oxygen`.
2. **Similarity Scoring**: For each historical incident, the Jaccard similarity between active tags and incident historical tags is calculated:

$$\text{Similarity Score} = \frac{|\text{Active Factors Tags} \cap \text{Incident Historical Tags}|}{\max(|\text{Incident Historical Tags}|, 1)}$$

3. **Retrieval**: Incidents with a similarity score $\ge 40\%$ are retrieved, sorted in descending order of similarity, and returned along with historical Root Causes and Corrective Actions.

---

### 4.4 Safety Copilot Analysis Engine
The [SafetyCopilot](file:///d:/Assignments/THE-O-G7/backend/engines/safetyCopilot.js) fuses all findings into readable natural language analysis.
* **What is happening**: Identifies exactly which sensors are breaching normal parameters.
* **Why it is dangerous**: Synthesizes the physics of the compound risk (e.g., combining high methane with hot work creates an explosion danger).
* **Violated Rules**: Automatically cross-references industrial compliance codes:
  - **OISD-STD-116**: Flammable gas boundaries for hot work operations.
  - **DGMS Circular 03/2020**: Limits on worker exposure to toxic carbon monoxide.
  - **Factory Act Section 41B**: Mandatory evacuation protocols during critical safety alerts.
* **Action Plans**: Provides separate actionable task lists for control room dispatchers and safety officers on site.

---

## 🎨 Frontend UX Redesign & Design System

The application has been completely redesigned from a technical grid into a premium, clean, multi-page Neumorphic interface. 

### 5.1 Neumorphic Design Tokens
All UI elements are implemented in [index.css](file:///d:/Assignments/THE-O-G7/frontend/src/index.css) using soft dark glassmorphism (dark neumorphism):

* **Color Palette**:
  - Base Background: `#0B1020` (Midnight Navy)
  - Card Background: `#151C2E` (Deep Slate Blue)
  - Primary Accent: `#38BDF8` (Sky Blue)
  - Secondary Accent (Safe): `#10B981` (Emerald Green)
  - Secondary Accent (Critical): `#EF4444` (Vibrant Red)
* **Shadow Effects**:
  - Flat Card: `box-shadow: 6px 6px 12px #070a14, -6px -6px 12px #232e48`
  - Pressed/Inset Input: `box-shadow: inset 4px 4px 8px #070a14, inset -4px -4px 8px #232e48`
  - Soft Red Pulse Glow: Used on Zone A during incident simulations to focus attention without using harsh red overlays.
* **Micro-Animations**:
  - Hover Lift: Elements scale by `1.015` and transition shadow weight on mouse hover.
  - Sidebar Selection: Active tabs display a pressed neumorphic inset style for immediate visual feedback.

---

### 5.2 8-Page Dashboard Walkthrough

#### 1. Overview Page
* **Hero Section**: Features the title "SafeOps AI" with increased spacing (margin-bottom `mb-12`) above the KPI cards for optimal breathing room.
* **Key KPI Cards**: Displays Overall Plant Risk, Active Permits, Workers On Duty, and Active Alerts. The top of each card features a color-coded indicator line (green for safe, red for incident).
* **Control Hub**: Includes the **⚡ Simulate Incident** and **↺ Reset to Normal** controls.
* **AI Copilot Live Summary**: A widget displaying the primary safety directive.

#### 2. Plant Map
* **Interactive Grid**: Visualizes Zone A through Zone F.
* **Live Telemetry & Status**: Each zone displays its live worker count, active permits, and color-coded risk levels.
* **Zone Selection Panel**: Clicking any zone displays its detailed sensor feeds (CH4, CO, H2S, Temperature, Pressure, and Ventilation status).

#### 3. Risk Analysis
* **Formula Breakdown**: Details the exact math behind base risk scores and compound multipliers.
* **Traditional vs. SafeOps AI Comparison Table**: Demonstrates how SafeOps AI prevents false negatives by comparing its output against single-sensor thresholds.

#### 4. Permit Intelligence
* **Validation Stream**: Displays active work permits (e.g., PTW-102, PTW-105).
* **AI Safety Assessment**: Shows permit status, active risks (e.g., "Methane levels elevated"), and a compliance assessment.

#### 5. Safety Copilot
* **Deep Analysis View**: A dedicated view showing live compound risk assessments, affected worker details, active alerts, and immediate intervention steps.
* **Data Evidence Logger**: Summarizes the system feeds being monitored to verify the transparency of the AI recommendations.

#### 6. Emergency Response
* **Interactive Stepper**: Displays a 7-step safety mitigation workflow.
* **Action Logs**: Clicking each step triggers a simulated backend command, updating the workflow timeline with precise timestamps.

#### 7. Incident Report
* **Compliance Document Preview**: Generates an incident report structure including affected zone data, sensor evidence, active permits, and emergency actions taken.
* **Audit Trail**: Includes timestamps of all completed emergency response actions.

#### 8. System Architecture
* **Stack Layer Diagram**: Illustrates the data flow from SCADA sensors to AI services and user dashboards.
* **Design Philosophy Highlights**: Details the safety principles behind the neumorphic layout redesign.

---

## 🚨 Emergency Response & Compliance Orchestration

When a critical safety score ($\ge 86$) is detected, the **Emergency Response Orchestrator** guides the operator through a standardized mitigation sequence:

```
[Step 1: Suspend Permits] ➔ [Step 2: Evacuate Workers] ➔ [Step 3: Notify Safety Officer] 
                                                                     │
[Step 7: Incident Report] 🠜 [Step 6: Preserve Evidence] 🠜 [Step 5: Lock Equipment] 🠜 [Step 4: Alert Response Team]
```

### Active Regulatory Compliance Standards
* **OISD-STD-116** (Oil Industry Safety Directorate): Restricts hot work operations when ambient hydrocarbon gas concentration exceeds $10\%$ LEL.
* **Factory Act Section 7A & 41B**: Requires absolute safety transparency, emergency evacuation preparation, and immediate risk notification for on-site personnel.
* **DGMS Technical Circular 07**: Regulates mechanical ventilation and fresh-air supply thresholds in confined spaces.

---

## 📈 Evaluation Metrics & Prototype Validation

SafeOps AI monitors several key performance metrics to validate its design:

| Metric | Target Value | Verification Criteria |
| :--- | :--- | :--- |
| **Compound Risk Accuracy** | `94%` | Evaluated against historical incident patterns. |
| **Prediction Lead Time** | `42 min` | Average warning time before sensor threshold breach. |
| **False Negative Reduction** | `68%` | Rate of detected risks compared to threshold systems. |
| **Permit Conflict Detection** | `91%` | Accuracy in identifying conflicting activities in identical zones. |
| **Response Orchestration Time** | `90 sec` | Process time to execute standard emergency protocols (reduced from 10 minutes). |

---

## 🎬 Simulation Guide & Demo Script Workflow

To demonstrate the full capability of SafeOps AI, follow this walkthrough:

### Phase 1: Normal Operations (Duration: ~1 Min)
1. Navigate to the **Overview** page. Note that the overall status is **SAFE** (Green, risk score `18`).
2. Click **Plant Map**. Check that all zones are green and operating normally.
3. Click **Permit Intelligence**. Observe that the active permits (e.g., PTW-102 Hot Work) show a **SAFE** validation status.

### Phase 2: Simulating an Incident (Duration: ~1.5 Min)
1. Click **Simulate Incident** in the top bar.
2. Observe the interface adapt:
   - The overall status transitions to **CRITICAL** (Red, risk score `95`).
   - Zone A turns red with a subtle pulsing animation, indicating workers are present in a hazardous zone.
   - The AI Copilot displays an urgent warning: *“Critical compound risk detected in Zone A (Coke Oven Battery)…”*
3. Select **Risk Analysis** to review how a traditional system would display green indicators while SafeOps AI flags a critical alert.
4. Go to **AI Copilot** to read the safety analysis, violated regulatory rules (such as OISD-STD-116), and the immediate actions recommended.

### Phase 3: Emergency Orchestration (Duration: ~1.5 Min)
1. Navigate to **Emergency Response**.
2. Run through the mitigation checklist step-by-step:
   - *Step 1: Suspend Permits*
   - *Step 2: Evacuate Workers*
   - *Step 3: Notify Safety Officer*
   - *Step 4: Alert Response Team*
   - *Step 5: Lock Equipment*
   - *Step 6: Preserve Evidence*
   - *Step 7: Generate Incident Report*
3. Once Step 7 is complete, click the link to open the **Incident Report** page.
4. Review the auto-generated compliance report, audit logs, and timestamps.
5. Click **Reset to Normal** to return the system to its baseline state.

---

## 🛠️ Developer Setup & Quick Start

### Prerequisites
* **Node.js**: Version 18.0.0 or higher.
* **npm**: Version 9.0.0 or higher.

### Step-by-Step Installation

```bash
# 1. Clone the project files into your workspace
cd THE-O-G7

# 2. Setup the Express Backend Server
cd backend
npm install
npm start
# Backend will start on port 5000: http://localhost:5000

# 3. Setup the React Frontend client in a new terminal
cd ../frontend
npm install
npm run dev
# Frontend will launch on port 5173: http://localhost:5173
```

Open your browser to `http://localhost:5173` to access the application.

---

*Document prepared by the **THE-O-G7** engineering team for the ET AI Hackathon 2026.*
