# I.R.I.S. — Project Context and Specification

**I.R.I.S. — Identity Recognition & Interactive System**
Final Year Project · BS Software Engineering · University of Management and Technology (UMT), Iqbal Campus, Sialkot
Team: 4 students · Document revised: 12 November 2026 · Status: scope and architecture agreed; software phase in progress

> **How to read this document.** Each section marks its content as one of:
> **Decided** (agreed by the team), **Proposed** (our working plan, still to be validated by prototyping), **Open** (unresolved), or **Historical** (from the earlier proposal, kept for reference only).

---

## 1. Summary

I.R.I.S. is a pair of assistive smart glasses for **people living with dementia or Alzheimer's disease**, plus one Android app used by both the wearer and their family caregivers.

Lightweight glasses carry a small camera board, a button, and a bone-conduction speaker. They stream images to the wearer's Android phone over Wi-Fi. The phone runs the I.R.I.S. app, which does all processing **on-device** and speaks back to the wearer through the glasses. It recognises family members, gives medication and meal reminders, reads labels, alerts caregivers if the wearer leaves a safe area, and helps them get home.

Core assistance works **without internet**. The cloud is used only to keep caregivers connected remotely (profile sync, alerts, location sharing) and for optional richer scene descriptions when online.

The project runs in two phases:

| Phase | Duration | Deliverable |
|---|---|---|
| **1. Software phase** (current) | ~2 months, ending at the 7th-semester evaluation | Complete software for all three parts (glasses firmware, app processing engine, caregiver features) running against simulated or development hardware. All six features working end-to-end. |
| **2. Hardware phase** | ~4 months (8th semester), until final defence | Build the wearable glasses, integrate them with the Phase 1 software, then evaluate and present. |

---

## 2. Decisions at a glance

| Topic | Decision | Status |
|---|---|---|
| Primary wearer | People living with dementia/Alzheimer's (early–moderate stage). Visually impaired users and adults over 50 are secondary audiences, not design targets. | Decided |
| Processing location | The wearer's **Android phone** runs all processing. The earlier "compute puck" and "on-glasses processing" designs are dropped. | Decided |
| Glasses ↔ phone link | **Wireless**: Wi-Fi for image and audio streams, BLE for pairing, control, and button events. | Decided (topology Proposed) |
| Glasses board | **Seeed Studio XIAO ESP32S3 Sense**: camera, microphone, Wi-Fi/BLE, microSD, and LiPo charging on a thumb-sized board. | Decided (local availability Open) |
| Glasses firmware | Small custom MCU firmware (ESP-IDF or Arduino-ESP32). | Decided |
| Audio output | **Custom bone-conduction transducer** driven by the ESP32 through an I2S amplifier. Audio is streamed from the phone over Wi-Fi. | Decided |
| Wearer input | **One physical button** on the frame (press patterns). No voice commands for the MVP. | Decided |
| App | **One app** with role-based modes: *Wearer mode* (connects to glasses, runs processing) and *Caregiver mode* ("Manage Patient" admin). | Decided |
| App stack | **React Native with Expo development builds** plus **custom Kotlin native modules** for the video stream, on-device ML, audio, and background service. | Decided |
| Platform | Android only. iOS is not a requirement. | Decided |
| Reference phone | **Xiaomi Mi Note 10 Lite** (minimum-spec target for the demo). | Decided |
| Connectivity model | Internet-independent core. Cloud for caregiver sync, remote alerts, and optional AI only. | Decided |
| Backend | **Firebase**: Auth, Firestore (with offline cache), Cloud Messaging for alerts, Storage for meal photos. | Decided |
| Accounts | 1 wearer + 1–3 caregivers per household in the demo. | Decided |
| Languages | **English and Urdu** for all spoken output. | Decided |
| Phase 1 features | **All six** features, each working end-to-end at equal depth (minimum versions defined in §4). | Decided |
| Hardware budget | ~**50,000 PKR, flexible**, for one wearable prototype in Phase 2. Phones are excluded (team already owns them). | Decided |
| Coding approach | AI-assisted: **Claude Code** as the coding agent, **Cursor** as the editor. | Decided |
| UI design | No separate design tool. UI is built directly from written screen specs. | Decided |
| Distribution | **Signed APK** downloaded from the project website. | Decided |
| Livestreaming | Dropped for now. | Decided |
| Project management | Jira (existing) and GitHub. | Decided |

### What changed from the earlier proposal

- **Compute moved to the phone.** The earlier plan put a Raspberry Pi Zero 2 W on the glasses and later considered a separate compute puck. Both are replaced by the wearer's phone. This removes the heat, weight, and battery burden from the face and uses hardware the family already owns.
- **The "works with the phone switched off" promise is withdrawn.** The phone is now required for all assistance. The promise kept is **internet independence**: no feature that helps the wearer in the moment depends on the internet.
- **Scope expanded** from face recognition only to six features.
- **The wearer's phone and the caregiver's phone run the same app** in different modes, linked through Firebase.

---

## 3. Users and roles

**Wearer (primary user).** A person living with early-to-moderate dementia. They should not need to operate the phone. The phone stays in a pocket, bag, or lanyard with the app running in Wearer mode as a background service. The wearer's only interaction is the glasses button.

**Caregivers (1–3 per household).** Family members who set up and manage the wearer's profile from their own phones in Caregiver mode (**Manage Patient**):
- enrol family faces
- set medication and meal schedules
- define the home location and safe zone
- view logs (medications, meals, alerts, location)
- receive alerts
- check device status

**Shared app, separate roles.** A caregiver can also open Manage Patient on the wearer's phone (protected by PIN or account login) for initial setup.

---

## 4. Features (all six in the Phase 1 demo)

All six must work end-to-end in the demo at equal depth. Each feature has a defined **minimum version** that counts as "working". Anything beyond it is a stretch goal.

| # | Feature | Minimum demo version | Where it runs | Works without internet? | Stretch goals |
|---|---|---|---|---|---|
| 1 | **Recognise loved ones** | Automatic face detection on sampled frames, matched against 5–10 enrolled people. Announces name and relationship in English or Urdu. Has an "unknown person" behaviour, a repeat-suppression window, and a button press for "who is this?" | Phone (on-device ML) | **Yes** | Multiple faces at once, caregiver-recorded voice clips |
| 2 | **Medication reminders** | Caregiver sets schedules. Spoken reminder at the set time. Wearer acknowledges with a button press. Missed or acknowledged doses are logged and synced to caregivers. **Does not verify that the medicine was taken.** | Phone | **Yes** (sync and caregiver notice resume when online) | Read the pill-bottle label to confirm the right medicine is in front of the camera |
| 3 | **Monitor daily diet** | Spoken meal-time reminders. The wearer presses the button to photograph the plate, and caregivers see a timestamped meal log with photos. No food recognition or nutrition estimates. | Phone + Firebase Storage | Reminders and capture: **Yes**. Photo upload is queued until online. | Food labelling |
| 4 | **Guide the wearer home** | **Assisted return**: on a long press or a geofence exit, the glasses speak calm reassurance, prompt the wearer to call or wait for a caregiver, and share live location with caregivers. Turn-by-turn navigation is **not** in scope. | Phone (GPS) + Firebase | Reassurance: **Yes**. Location sharing needs mobile data. | Simple spoken distance and direction to home ("home is 300 m away") |
| 5 | **Scenes, objects, and text** | Button-triggered only. A double press reads text in front of the wearer (on-device OCR). On-device object labels answer "what is in front of me". When online, an optional cloud vision model gives a richer description. | Phone, with optional cloud | OCR and object labels: **Yes**. Rich description: online only, with offline fallback. | Urdu text reading (OCR) |
| 6 | **Geofencing and wandering alerts** | Caregiver sets home and safe-zone radius. The phone detects exit and alerts caregivers through push notification with location. The wearer hears a gentle prompt. | Phone (geofence) + Firebase Cloud Messaging | Detection: **Yes**. Remote alert needs mobile data, otherwise queued, with SMS fallback as an Open item. | SMS fallback, quiet hours |

**Safety boundaries (Decided).** I.R.I.S. is an assistive prototype, not a medical device.
- Medication logs record acknowledgement, not ingestion.
- OCR and scene descriptions can be wrong and must not be relied on for dosage decisions.
- Location features support caregivers. They do not replace supervision.
- When recognition is uncertain, the system stays silent or says "I'm not sure" rather than guessing a name.

**Wearer button (Proposed mapping).**

| Press | Action |
|---|---|
| Single | "Who is this?" |
| Double | Read text / describe scene |
| Long (≈2 s) | Help: assisted return and caregiver alert |
| Press after a reminder | Acknowledge (medication or meal) |

---

## 5. System architecture

### 5.1 Components

```
┌──────────────── GLASSES ────────────────┐            ┌──────────── WEARER'S ANDROID PHONE ────────────┐
│ XIAO ESP32S3 Sense                       │  Wi-Fi     │ I.R.I.S. app — Wearer mode (background service) │
│  • camera → JPEG frames ────────────────┼──────────► │  • frame receiver (Kotlin native module)        │
│  • button / (mic, IMU later)  ──────────┼── BLE ───► │  • face detect → embed → match                  │
│  • I2S amp → bone-conduction transducer ◄┼── Wi-Fi ── │  • OCR / object labels                          │
│  • LiPo battery + charging              │  audio     │  • TTS / prompt audio (English, Urdu)           │
│  • firmware: pairing, stream, OTA       │            │  • scheduler (meds, meals), geofence, GPS       │
└──────────────────────────────────────────┘            │  • local DB: profiles, embeddings, logs         │
                                                         └───────────────┬─────────────────────────────────┘
                                                                         │ internet (when available)
                                                         ┌───────────────▼──────────────┐      ┌──────────────────────────┐
                                                         │ Firebase                      │◄────►│ Caregiver phones (1–3)    │
                                                         │  Auth · Firestore · FCM ·     │      │ I.R.I.S. app — Caregiver  │
                                                         │  Storage                      │      │ mode ("Manage Patient")   │
                                                         └───────────────┬──────────────┘      └──────────────────────────┘
                                                                         │ optional, online only
                                                                 Cloud vision model (rich scene description)
```

### 5.2 Main data flows

**Enrolment (caregiver → wearer).**
1. A caregiver adds a person (photos, name, relationship, optionally a voice clip) in Manage Patient.
2. The photos are uploaded to Firestore and Storage.
3. The wearer's phone syncs the record and generates face embeddings **locally**.
4. The wearer's phone confirms "applied", which caregivers see as sync status.

Face embeddings are always generated on the wearer's phone with one pinned model version, so enrolment and runtime embeddings are always compatible.

**Runtime recognition.**
1. The glasses stream frames at a low sampled rate (Proposed: 1–3 fps, VGA or lower).
2. The phone detects faces, computes embeddings, and matches them against local profiles.
3. A confidence decision determines what happens next.
4. If a match is confident and the person was not announced recently, the phone sends the announcement audio to the glasses.

**Reminders.**
1. The phone scheduler fires at the set time.
2. A spoken prompt plays through the glasses.
3. If the wearer presses the button, an acknowledgement is logged. If not, it is logged as missed after a timeout.
4. The log syncs to Firestore, and caregivers are notified of missed doses.

**Wandering.**
1. The phone geofence detects an exit.
2. A gentle prompt plays to the wearer.
3. An FCM alert with location goes to caregivers.
4. Location updates are shared until a caregiver acknowledges.

### 5.3 Connectivity matrix

| Capability | Glasses only | Phone, no internet | Phone + internet |
|---|---|---|---|
| Face recognition and announcements | ✗ | ✓ | ✓ |
| Medication and meal reminders, acknowledgements | ✗ | ✓ (logged locally) | ✓ (synced) |
| Meal photo log | ✗ | ✓ (captured, queued) | ✓ (uploaded) |
| OCR and object labels | ✗ | ✓ | ✓ |
| Rich scene description | ✗ | ✗ (falls back to labels) | ✓ |
| Geofence exit detection and wearer prompt | ✗ | ✓ | ✓ |
| Remote caregiver alert and live location | ✗ | ✗ (queued; SMS fallback Open) | ✓ |
| Enrolment and profile changes | ✗ | Only directly on the wearer's phone | ✓ (from any caregiver phone) |

**Glasses-only behaviour (Proposed).** If the phone link drops, the glasses play a short local "connection lost" tone stored on the board and keep retrying. Nothing else works without the phone.

### 5.4 Glasses ↔ phone link (Proposed, to validate)

- **BLE**: pairing, Wi-Fi credential handover, button events, battery level, firmware version.
- **Wi-Fi**: the glasses join the **wearer phone's hotspot** (keeps the phone's mobile data available for alerts). They send JPEG frames over a WebSocket and receive compressed audio clips (e.g. Opus or 16 kHz PCM) for the I2S amplifier.
- **Security**: a pairing key is exchanged over BLE, and all messages carry a device token.
- **Updates**: OTA firmware is pushed from the app with version checks and rollback (ESP-IDF dual partitions).

**Risks to measure first:**
- Wi-Fi throughput and latency from the ESP32-S3
- whether the hotspot can stay on reliably in the background on MIUI
- glasses battery drain while streaming
- audio latency from button press to sound

---

## 6. Technology stack

| Layer | Choice | Closest alternative | Notes / validation needed |
|---|---|---|---|
| Glasses MCU | Seeed XIAO ESP32S3 Sense | ESP32-CAM (AI-Thinker): cheaper and sold locally, but bulkier with no native USB | Check stock in Pakistan; plan import lead time. Camera sensor varies by batch (OV2640/OV3660). |
| Glasses firmware | ESP-IDF (C/C++) with esp32-camera | Arduino-ESP32 (faster start, less control) | OTA, I2S audio, BLE + Wi-Fi coexistence |
| Audio | I2S amplifier (e.g. MAX98357A class) + bone-conduction transducer | — | Loudness for older listeners, power draw, mounting at the temple |
| App framework | React Native + Expo development builds (TypeScript) | Native Kotlin (Jetpack Compose) | Real-time work must live in Kotlin native modules, not JavaScript. Fall back to native Kotlin for the processing engine if performance fails. |
| Native processing | Kotlin native modules: frame receiver, ML pipeline, audio sender, foreground service | — | Android foreground service plus MIUI battery-optimisation exemptions |
| Face detection | Google ML Kit Face Detection or MediaPipe Face Detector | — | On-device, free |
| Face embeddings | MobileFaceNet-class model via LiteRT (TensorFlow Lite) | Other lightweight ArcFace-family models | Check model licence; pin one version; measure accuracy and latency on the Mi Note 10 Lite |
| OCR | ML Kit Text Recognition (Latin script) | — | **Urdu (Nastaliq) OCR has no good on-device option**, so Urdu text reading is a stretch goal |
| Object labels | ML Kit Image Labeling / Object Detection | MediaPipe Object Detector | Labels must map to English and Urdu phrases |
| Rich scene description (optional) | A cloud vision-language API, called only when online and button-triggered | — | Cost, privacy notice, and what is sent (a single frame only) |
| Speech output | Pre-generated clips for fixed phrases and names + Android TTS for dynamic text | Caregiver-recorded voice clips (any language) | **Urdu TTS quality and offline availability on the reference phone must be tested.** Recorded clips are the fallback. |
| Local storage | SQLite (e.g. expo-sqlite or op-sqlite) + files | — | Embeddings, profiles, schedules, logs, audio clips |
| Backend | Firebase: Auth, Firestore, Cloud Messaging, Storage | Supabase | Free tier limits; security rules per household |
| Geofence/location | Android Fused Location / Geofencing API (native module or Expo Location) | — | Background location permission; MIUI background killing |
| Distribution | Signed APK from the project website, with in-app version check | Play Console closed testing | Sideload instructions for caregivers |

---

## 7. Phase 1: software on simulated hardware

Real glasses are not built until Phase 2, so every hardware dependency sits behind a **hardware abstraction layer** with swappable implementations (Proposed):

| Real part (Phase 2) | Phase 1 stand-in |
|---|---|
| Glasses camera stream | XIAO dev board on the desk, the phone's own camera, or a laptop webcam / recorded-video streamer that speaks the same WebSocket protocol |
| Glasses button | On-screen debug button, or a real button on the dev board |
| Bone-conduction audio | Phone speaker or earphones, or the dev board with a small speaker |
| GPS movement | Android mock locations / recorded routes |

**Recorded test clips** (consented team members only) give repeatable recognition tests.

The **glasses ↔ phone protocol is specified first** and frozen early. Firmware and app are built against it in parallel.

**Phase 1 purchases (Proposed, small).** One or two XIAO ESP32S3 Sense boards, a breadboard I2S amplifier, a small speaker or bone-conduction transducer, and a button, so that firmware and the real link are tested before the evaluation.

---

## 8. Team and workflow

- **Approach.** The team relies on AI-assisted development. Claude Code writes most of the code, and Cursor is used for reading, reviewing, and small edits. Other chat assistants are for second opinions only.
- **Team skills.** Prior hands-on experience in React Native, ML, embedded C, or Android is not established. Every merged change must therefore be **reviewed, run, and tested by a team member**, and each member must be able to explain the code they own at the defence.
- **Repository.** One GitHub monorepo (`/firmware`, `/app`, `/docs`, `/protocol`, `/test-data`) with a `CLAUDE.md` holding conventions, and Jira tickets linked to branches and PRs.

**Ownership (Proposed, one owner per area).**

| Area | Owner |
|---|---|
| Glasses firmware and protocol | Member A |
| Native processing modules (stream, ML, audio) | Member B |
| React Native app: Wearer mode, Caregiver mode UI, and Firebase | Member C |
| Reminders, diet, geofence/assisted return, testing and documentation | Member D |

- **Shared contracts.** Agree and freeze the protocol spec, Firestore data model, and HAL interfaces by the end of week 2.
- **Integration rhythm.** A weekly end-to-end demo build on the reference phone.
- **Secrets.** No API keys, Firebase credentials, or real family photos in the repository.

---

## 9. Phase 1 plan (~8 weeks)

| Week | Goals |
|---|---|
| 1–2 | Freeze the protocol, data model, and HAL. Set up the Expo app skeleton with a Kotlin module and roles. Get the XIAO board streaming JPEG to the phone over Wi-Fi (or a laptop stand-in). Set up Firebase. **Measure Urdu TTS on the reference phone.** |
| 3–4 | Face recognition pipeline on the phone, enrolment flow, and announcement audio to the stand-in output. Reminders engine (medication and meals) and button events. |
| **4 checkpoint** | Is face recognition working end-to-end? If not, reduce the depth of the other features to the minimum versions in §4 so that all six still work. |
| 5–6 | OCR and object labels, optional cloud description, meal photo log, geofence and assisted return, caregiver alerts and live location. |
| 7 | Full integration on the Mi Note 10 Lite, offline tests, sync and recovery tests, bug fixing. |
| 8 | Measurements against §10, demo script, documentation, evaluation preparation. |

**Phase 2 (~4 months, 8th semester).**
1. Procure parts.
2. Build the glasses frame and electronics.
3. Replace stand-ins with real hardware.
4. Run battery, thermal, and comfort tests.
5. Hold a usability session with healthy older volunteers (subject to university approval).
6. Prepare for the final defence.

---

## 10. Acceptance criteria (Proposed targets, to be measured)

| Area | Target | Method |
|---|---|---|
| Recognition accuracy | ≥ 90% correct identification of enrolled people at 0.5–2 m, indoors, frontal ±30° | Labelled test clips of consented volunteers |
| False announcements | ≤ 2% of unknown faces announced as an enrolled person | Clips of non-enrolled people |
| Latency | ≤ 2 s from face entering view (or button press) to the start of audio | Timestamped logs |
| Repeat suppression | Same person not announced again within a configurable window (default 5 min) | Scripted test |
| Reminders | 100% of scheduled reminders fire on time while the app is backgrounded for 8 h | Overnight test on the reference phone |
| Offline operation | Features 1, 2, 3 (capture), 5 (OCR and labels), and 6 (detection) work in airplane mode | Test script |
| Sync recovery | An interrupted enrolment sync completes or clearly reports failure. Profiles are never half-applied. | Fault injection |
| Alerts | Geofence-exit alert reaches a caregiver within 60 s when online. It is queued and delivered after reconnect. | Field test with mock and real GPS |
| Phase 2 additions | Glasses battery life, surface temperature near the face, weight, comfort rating | Measured in Phase 2 |

---

## 11. Privacy and ethics

- **Biometric data.** Face embeddings are generated and stored **only on the wearer's phone**. Enrolment photos pass through Firebase Storage for sync and are deleted after embedding (Proposed), or kept encrypted if re-enrolment is needed (Open).
- **Consent.** Each enrolled person consents before enrolment. Caregivers can delete a person, which removes their data from all devices.
- **Cloud vision.** Single frames are sent only on a button press, only when online, and only if a caregiver has enabled it. This is shown in settings.
- **Location data.** Visible only to linked caregivers of that household.
- **Lost phone.** Caregivers can remotely unlink and wipe the wearer's data via Firebase.
- **Testing.** Phase 1 uses team members and consented volunteers only. No patient testing is planned. Phase 2 usability testing uses healthy older volunteers, subject to university approval.
- **Claims.** Benefits such as reduced distress or caregiver burden are aims, not demonstrated outcomes.

---

## 12. Hardware outline for Phase 2 (budget ~50,000 PKR, flexible)

Items only. **Prices and local stock are to be checked and recorded with dates before purchase.**

| Item | Qty | Notes |
|---|---|---|
| Seeed XIAO ESP32S3 Sense | 1–2 (+1 spare) | Import if not stocked locally |
| I2S amplifier module (MAX98357A class) | 1–2 | |
| Bone-conduction transducer / exciter | 1–2 | Test loudness and mounting |
| Small LiPo battery (≈300–500 mAh) + protection | 1–2 | Size versus runtime trade-off is measured in Phase 2 |
| Tactile button, wiring, connectors | — | |
| Glasses frame (plain or non-prescription) | 1–2 | Fit, weight balance, clip-on mounting |
| 3D-printed housings / clips | — | Access to a printer is Open |
| Optional: IMU module | 1 | Only if a feature needs it (e.g. fall detection, future work) |

**Recurring costs.**
- Firebase stays on the free tier at prototype scale.
- Optional cloud vision API is pay-per-use, so set a hard cap.
- Mobile data on the wearer's phone is needed for remote alerts.

---

## 13. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Six features at equal depth in ~8 weeks with an AI-reliant team | Features half-work at evaluation | Minimum versions defined in §4, a week-4 checkpoint, a weekly end-to-end build, and test scripts per feature |
| React Native performance for real-time video and ML | Lag, dropped frames | All real-time work in Kotlin native modules. JavaScript handles UI and orchestration only. Fall back to a native Kotlin processing engine. |
| ESP32-S3 Wi-Fi streaming and audio return | Latency, battery drain, dropouts | Low-resolution sampled frames. Measure in weeks 1–2. Pre-send common audio clips to the glasses' storage. |
| MIUI killing background services | Missed reminders and alerts | Foreground service, battery-optimisation exemption, autostart permission, overnight tests |
| Urdu speech quality offline | Unclear announcements | Test early. Use pre-generated or caregiver-recorded clips for names and fixed phrases. |
| Urdu text reading (OCR) | Not achievable offline | English and Latin-script OCR in MVP. Urdu OCR is future or cloud-only. |
| Phone dependence | No help if the phone is forgotten or dead | Caregiver alert when the glasses disconnect or the phone battery is low. Documented limitation. |
| XIAO board availability in Pakistan | Phase 1 and 2 delays | Order early, buy spares, ESP32-CAM as fallback |
| Over-trust in OCR, medication, or navigation | Safety | Clear boundaries (§4), no dosage instructions, "not sure" behaviour |

---

## 14. Prior work (checked 12 November 2026)

| Work | What we confirmed | How I.R.I.S. differs |
|---|---|---|
| **CareYaya Health Technologies — MedaCareLLM** (USA, 2024) | AI smart-glasses platform for dementia. Recognises familiar faces and gives prompts through bone-conduction earphones or hearing aids, reads medication labels with dose reminders, and tracks diet patterns. Demonstrated at TechCrunch Disrupt, October 2024. Whether it depends on the cloud was **not confirmed** in public sources. | Closest commercial comparison. I.R.I.S. aims for offline core features, low cost for Pakistan, Urdu output, and a caregiver workflow. |
| **Kadhim, Hariri, Smaoui Zghal, Ben Aissa — "A face recognition application for Alzheimer's patients using ESP32-CAM and Raspberry Pi"**, *Journal of Real-Time Image Processing* 20(5):100, 2023 | Glasses with an ESP32-CAM stream video to a Raspberry Pi 4. Reports about 1.1 s end-to-end on the Pi. Runs automatically. | Same glasses-camera-to-separate-processor pattern. I.R.I.S. uses the phone, adds a caregiver app, reminders, and location features. |
| **Saleh, Ali, Ezzat — "Face Recognition-Based Smart Glass for Alzheimer's Patients"**, 2022 10th Int. Japan-Africa Conf. on Electronics, Communications and Computations (JAC-ECC), Cairo | Title, authors, and venue confirmed. The hardware details recorded in our earlier notes (Pi 4, ultrasonic sensor, GPS) were **not verified**. | To be re-checked from the full paper. |
| **George, Harshini, Shivani — "Smart Glasses for Facial Recognition and Memory Assistance in Alzheimer's care"**, *Alzheimer's & Dementia* 21(Suppl 4):e103276, 2025 (conference abstract) | ESP32-CAM with face encodings trained in Python and run on the board, TTS to earphones, a touch sensor to toggle features, and GPS location for caregivers via an app. **Correction:** our earlier note claimed it relies on a live processing link, but the abstract describes on-board recognition. | Abstract-level work with no reported evaluation detail. I.R.I.S. adds enrolment sync, reminders, OCR, and measured criteria. |
| **US Patent 12,191,035 — "Advanced augmented assistive device for dementia, Alzheimer's disease, and visual impairment patients"** | A **granted patent** issued 7 January 2025. Inventors are associated with Florida International University (M. M. Hasan, N. Pala). | Read the claims before finalising the design, to understand overlap. |
| **Zamir et al. — "Face Detection & Recognition from Images & Videos Based on CNN & Raspberry Pi"**, *Computation* 10(9):148, 2022 (MDPI) | **Correction:** published in *Computation*, not the *Journal of Imaging*. Authors include Mirpur University of Science & Technology, Pakistan. It is a surveillance-oriented face-recognition system, not an assistive device. | Useful as a Pakistani Raspberry Pi face-recognition reference only. |
| *Additional:* Tecnológico de Monterrey — concept smart glasses with real-time face recognition and a companion mobile app (IEEE, 2025) | Conceptual design tested on 18 people and 440 images, with difficulties in non-frontal poses and varied lighting. | Confirms that glasses + phone app is an active research pattern. I.R.I.S. must differentiate on the full working system and evaluation. |

**Differentiation claim (Decided wording).** We do **not** claim to be the first such system. We aim to show a low-cost, phone-based, internet-independent assistive system for Pakistani households with Urdu output, a complete caregiver workflow, and measured results.

Dementia prevalence statistics from the earlier proposal must be re-checked against original sources before reuse.

---

## 15. Open questions

1. Exact date of the 7th-semester evaluation, and what the supervisor expects to see.
2. Whether the XIAO ESP32S3 Sense is stocked by Pakistani suppliers, or must be imported (lead time).
3. Wi-Fi topology: phone hotspot versus glasses access point. Decide after the week 1–2 throughput test.
4. SMS fallback for wandering alerts when the wearer's phone has no data.
5. Whether enrolment photos are kept (encrypted) or deleted after embedding.
6. Which cloud vision API to use for rich descriptions, and its cost cap.
7. Access to a 3D printer and electronics lab for Phase 2.
8. University ethics approval process for Phase 2 volunteer testing.
9. Whether caregiver-recorded voice clips replace TTS for names by default.

---

## Appendix A: Historical baseline (earlier proposal, superseded)

- **Scope:** recognise 5–10 enrolled family members indoors at 0.5–2 m and announce name and relationship via bone conduction. Data stored on the glasses.
- **Hardware:** Raspberry Pi Zero 2 W + camera on the glasses, Raspberry Pi OS, Python.
- **ML:** MediaPipe face detection, MobileFaceNet via TensorFlow Lite.
- **App:** Flutter or React Native, generating embeddings and audio (Piper TTS / eSpeak-NG) on the phone and pushing packages to the glasses over local Wi-Fi.
- **Promise:** keep recognising people with the phone and home Wi-Fi switched off.
- **Deferred at the time:** medication reminders, geofencing, wandering alerts, routine prompts, and cloud sync. All of these are now in scope.
- **Superseded tools:** Antigravity IDE, UXMagic, Paper, and model names in early notes (Argon 4, Gemini 3.8 Flash, GLM 5.3, DeepSeek 4.1 Flash, MiMo, etc.). The workflow is now Claude Code + Cursor.
