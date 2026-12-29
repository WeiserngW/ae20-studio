// AE-20 Live Stage & Studio Suite — Module: js/main.js
import { S, bus } from "./state.js";
import { initAe20FingeringVisualizer, initAllScenesBrowser, initExtraPerfButtons, initFavGridAutoFitObserver, initFavorites, initMixerConsole, initSceneEditor, renderLibrary, syncU05MidiMode } from "./library-editor.js";
import { bindEvents, initChordVoicing, initEditorExtras, initFavQuickDock, initLiveSoundSculptor, initMiniHud, initPreGigSelfTest, initProWorkstationFeatures, initStageThemeAndLock, initTransposeControls, populateSceneDropdown, renderSetlist } from "./stage-setlist.js";
import { setupSvdPatcher } from "./svd-patcher.js";
import { initAmbientPadSynth, initEwiProControls, initSmartHarmonizer } from "./audio-engine.js";
import { initAiChatbot, initCloudSync } from "./ai-copilot.js";
import { initMIDI, renderMidiSettings } from "./midi-sysex.js";
import { initPWA } from "./state.js";
// ============================================================================
// Bootstrap
// ============================================================================
syncU05MidiMode();
populateSceneDropdown();
bindEvents();
setupSvdPatcher();
renderSetlist();
renderLibrary();
initFavorites();
initAllScenesBrowser();
initSceneEditor();
initEditorExtras();
initMixerConsole();
initExtraPerfButtons();
initChordVoicing();
initMiniHud();
initTransposeControls();
initFavQuickDock();


initProWorkstationFeatures();
initSmartHarmonizer();
initEwiProControls();
initAmbientPadSynth();
initAe20FingeringVisualizer();
initCloudSync();
initFavGridAutoFitObserver();
initStageThemeAndLock();
initPreGigSelfTest();
initLiveSoundSculptor();
initAiChatbot();
renderMidiSettings();
initPWA();
initMIDI(true);


