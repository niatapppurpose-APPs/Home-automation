import { useState, useEffect, useCallback } from "react";
import {
    DEFAULT_PIN_MAP,
    ICON_MAP,
    PIN_ICON_OPTIONS,
    PIN_TYPE_OPTIONS,
    ACTIVE_GRADIENT_MAP,
    DOT_COLOR_MAP,
    loadPinConfig,
    savePinConfig,
    getHasSeenWelcome,
    setHasSeenWelcome,
    getSortedPins,
    getPriorityPins,
    savePinState,
    fetchPinState,
} from "../espLogic";

// ─── Toast Component ────────────────────────────────────────────
function Toast({ message, type, visible }) {
    return (
        <div
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3.5 rounded-xl text-sm z-[200] border transition-all duration-300 shadow-[0_10px_40px_rgba(0,0,0,0.4)]
        ${type === "success" ? "border-green-500 text-green-500" : "border-red-500 text-red-500"}
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[100px]"}
        bg-[#1a1a24]`}
        >
            {message}
        </div>
    );
}

// ─── Main Page Component ────────────────────────────────────────
export default function MainPage() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [pinMap, setPinMap] = useState(loadPinConfig);
    const [pinState, setPinState] = useState(() => Array(22).fill(0));
    const [statusText, setStatusText] = useState("Connecting...");
    const [statusColor, setStatusColor] = useState("#6b7280");
    const [showWelcome, setShowWelcome] = useState(() => !getHasSeenWelcome());
    const [toast, setToast] = useState({ message: "", type: "success", visible: false });
    const [darkMode, setDarkMode] = useState(true);

    // Config form state
    const [selectedPinIndex, setSelectedPinIndex] = useState(0);
    const [configName, setConfigName] = useState("");
    const [configType, setConfigType] = useState("default");
    const [configIcon, setConfigIcon] = useState("lightbulb");

    // ── Toast helper ────
    const showToast = useCallback((message, type = "success") => {
        setToast({ message, type, visible: true });
        setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3000);
    }, []);

    // ── Update status helper ────
    const updateStatus = useCallback((text, color) => {
        setStatusText(text);
        setStatusColor(color);
    }, []);

    // ── Load remote state on mount ────
    useEffect(() => {
        (async () => {
            updateStatus("Syncing...", "#3b82f6");
            try {
                const remotePins = await fetchPinState();
                if (remotePins) {
                    setPinState(remotePins);
                    updateStatus("Online", "#22c55e");
                } else {
                    updateStatus("Online", "#22c55e");
                }
            } catch (err) {
                console.error("Connection Error:", err);
                updateStatus("Offline", "#ef4444");
            }
        })();
    }, [updateStatus]);

    // ── Load config form when selected pin changes ────
    useEffect(() => {
        const selected = pinMap.find((p) => p.index === selectedPinIndex);
        if (selected) {
            setConfigName(selected.name);
            setConfigType(selected.type);
            setConfigIcon(selected.icon || "power_settings_new");
        }
    }, [selectedPinIndex, pinMap]);

    // ── Toggle pin ────
    const togglePin = async (index) => {
        const newState = [...pinState];
        newState[index] = newState[index] === 0 ? 1 : 0;
        setPinState(newState);
        updateStatus("Saving...", "#f59e0b");

        try {
            await savePinState(newState);
            updateStatus("Online", "#22c55e");
        } catch {
            updateStatus("Connection Failed", "#ef4444");
            showToast("Failed to save. Check connection.", "error");
        }
    };

    // ── Save config ────
    const handleSaveConfig = () => {
        const newMap = pinMap.map((pin) => {
            if (pin.index === selectedPinIndex) {
                return {
                    ...pin,
                    name: configName || `GPIO ${pin.pin}`,
                    type: configType,
                    icon: configIcon,
                };
            }
            return pin;
        });
        setPinMap(newMap);
        savePinConfig(newMap);
        showToast("Configuration saved!", "success");
    };

    // ── Reset config ────
    const handleResetConfig = () => {
        if (window.confirm("Reset all pin configurations to default?")) {
            const fresh = JSON.parse(JSON.stringify(DEFAULT_PIN_MAP));
            setPinMap(fresh);
            savePinConfig(fresh);
            showToast("Configuration reset!", "success");
        }
    };

    // ── Dismiss welcome ────
    const dismissWelcome = () => {
        setShowWelcome(false);
        setHasSeenWelcome();
    };

    // ── Derived data ────
    const sortedPins = getSortedPins(pinMap);
    const priorityPins = sortedPins.filter((p) => p.type !== "default");
    const standardPins = sortedPins.filter((p) => p.type === "default");
    const configSorted = getSortedPins(pinMap);
    const priorityPreview = getPriorityPins(pinMap);

    // ── Tab data ────
    const tabs = [
        { id: "dashboard", icon: "dashboard", label: "Dashboard" },
        { id: "configure", icon: "settings", label: "Configure" },
        { id: "overview", icon: "info", label: "Pin Overview" },
    ];

    // ── Pin overview data ────
    const safePins = [
        { num: "GPIO 4", desc: "ADC, Touch" },
        { num: "GPIO 5", desc: "VSPI SS" },
        { num: "GPIO 12", desc: "ADC, Touch, HSPI" },
        { num: "GPIO 13", desc: "ADC, Touch, HSPI" },
        { num: "GPIO 14", desc: "ADC, Touch, HSPI" },
        { num: "GPIO 16", desc: "General Purpose" },
        { num: "GPIO 17", desc: "General Purpose" },
        { num: "GPIO 18", desc: "VSPI SCK" },
        { num: "GPIO 19", desc: "VSPI MISO" },
        { num: "GPIO 21", desc: "I2C SDA" },
        { num: "GPIO 22", desc: "I2C SCL" },
        { num: "GPIO 23", desc: "VSPI MOSI" },
        { num: "GPIO 25", desc: "ADC, DAC" },
        { num: "GPIO 26", desc: "ADC, DAC" },
        { num: "GPIO 27", desc: "ADC, Touch" },
        { num: "GPIO 32", desc: "ADC, Touch" },
        { num: "GPIO 33", desc: "ADC, Touch" },
    ];
    const cautionPins = [
        { num: "GPIO 0", desc: "Boot mode select - Must be HIGH for normal boot" },
        { num: "GPIO 2", desc: "Boot mode - Connected to onboard LED" },
        { num: "GPIO 15", desc: "Boot log output - Outputs debug on boot" },
    ];
    const dangerPins = [
        { num: "GPIO 1", desc: "TX - Used for Serial communication" },
        { num: "GPIO 3", desc: "RX - Used for Serial communication" },
        { num: "GPIO 6-11", desc: "Connected to SPI Flash - DO NOT USE" },
    ];

    return (
        <div className={`min-h-screen transition-colors duration-300 ${darkMode ? "bg-[#0a0a0f] text-white" : "bg-[#f8fafc] text-slate-800"} font-['Inter',sans-serif] leading-relaxed`}>
            {/* ═══ NAVIGATION ═══ */}
            <nav className={`flex flex-col md:flex-row justify-between items-center px-4 md:px-8 py-4 ${darkMode ? "bg-[#12121a] border-[#2a2a3a]" : "bg-white border-slate-200"} border-b sticky top-0 z-50 backdrop-blur-[10px] gap-4 md:gap-0`}>
                {/* Logo */}
                <div className="flex-1 flex md:justify-start justify-center">
                    <div className="flex items-center font-bold text-xl gap-2.5">
                        <span className={`material-icons ${darkMode ? "text-blue-500" : "text-blue-600"} text-[28px]`}>memory</span>
                        <span>SmartConnect</span>
                    </div>
                </div>

                {/* Tabs */}
                <div className={`flex gap-1.5 ${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-slate-100 border-slate-200"} p-1.5 rounded-xl border w-full md:w-auto overflow-x-auto`}>
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center justify-center gap-2 px-3 md:px-5 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all duration-200 cursor-pointer border-none flex-1 md:flex-none whitespace-nowrap
                ${activeTab === tab.id
                                    ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                                    : `${darkMode ? "text-gray-400 hover:text-white hover:bg-[#22222e]" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"}`}`}
                        >
                            <span className="material-icons text-[18px] md:text-[20px]">{tab.icon}</span>
                            <span className="inline">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Status Badge */}
                <div className="flex-1 flex md:justify-end justify-center">
                    <div className={`flex items-center gap-2 ${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200"} px-4 py-2 rounded-[20px] text-[0.85rem] border shadow-sm`}>
                        <span
                            className="h-2.5 w-2.5 rounded-full animate-[pulse-dot_2s_infinite] transition-all duration-300"
                            style={{ backgroundColor: statusColor, boxShadow: statusColor === "#22c55e" ? `0 0 10px ${statusColor}` : "none" }}
                        />
                        <span className={darkMode ? "text-gray-300" : "text-slate-600"}>{statusText}</span>
                    </div>
                </div>
            </nav>

            {/* ═══ WELCOME MODAL ═══ */}
            {showWelcome && (
                <div className="fixed inset-0 bg-black/85 z-[100] flex justify-center items-center backdrop-blur-[8px] p-5">
                    <div className="bg-[#12121a] w-full max-w-[600px] rounded-[20px] p-8 md:p-8 px-4 md:px-8 border border-[#2a2a3a] max-h-[90vh] overflow-y-auto text-center">
                        {/* Header */}
                        <div className="mb-8">
                            <span className="material-icons text-blue-500 text-[64px] mb-4 block">router</span>
                            <h2 className="text-[1.75rem] font-bold mb-2">Welcome to SmartConnect</h2>
                            <p className="text-gray-400">ESP32 Home Automation Controller</p>
                        </div>

                        {/* Quick Overview */}
                        <div className="mb-8 text-left">
                            <h4 className="flex items-center gap-2 mb-4 text-gray-400 text-[0.9rem] uppercase tracking-[0.5px] font-semibold">
                                <span className="material-icons">bolt</span> Quick Pin Overview
                            </h4>
                            <div className="flex flex-col gap-3">
                                {/* Safe */}
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-[#1a1a24] border border-[#2a2a3a]">
                                    <span className="material-icons text-green-500 text-[28px]">check_circle</span>
                                    <div>
                                        <strong className="block mb-0.5">Safe to Use</strong>
                                        <p className="text-[0.85rem] text-gray-400 m-0">GPIO 4, 5, 12-19, 21-23, 25-27, 32-33</p>
                                    </div>
                                </div>
                                {/* Caution */}
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-[#1a1a24] border border-[#2a2a3a]">
                                    <span className="material-icons text-amber-400 text-[28px]">warning</span>
                                    <div>
                                        <strong className="block mb-0.5">Use with Caution</strong>
                                        <p className="text-[0.85rem] text-gray-400 m-0">GPIO 0, 2, 15 (Boot pins)</p>
                                    </div>
                                </div>
                                {/* Danger */}
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-[#1a1a24] border border-[#2a2a3a]">
                                    <span className="material-icons text-red-500 text-[28px]">dangerous</span>
                                    <div>
                                        <strong className="block mb-0.5">Avoid</strong>
                                        <p className="text-[0.85rem] text-gray-400 m-0">GPIO 1, 3 (Serial TX/RX)</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Configured Pins Preview */}
                        <div className="mb-6 text-left">
                            <h4 className="flex items-center gap-2 mb-4 text-gray-400 text-[0.9rem] uppercase tracking-[0.5px] font-semibold">
                                <span className="material-icons">star</span> Your Configured Pins
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {priorityPreview.length === 0 ? (
                                    <p className="text-gray-500 text-[0.9rem]">No priority pins configured yet.</p>
                                ) : (
                                    priorityPreview.map((pin) => (
                                        <div key={pin.index} className="flex items-center gap-2 px-4 py-2 bg-[#1a1a24] rounded-[20px] text-[0.85rem] border border-[#2a2a3a]">
                                            <div className={`w-2.5 h-2.5 rounded-full ${DOT_COLOR_MAP[pin.type] || "bg-gray-500"}`} />
                                            <span>{pin.name}</span>
                                            <span className="text-gray-500">GPIO {pin.pin}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <button
                            onClick={dismissWelcome}
                            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold text-[1.1rem] py-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] cursor-pointer border-none"
                        >
                            <span className="material-icons">arrow_forward</span>
                            Go to Dashboard
                        </button>
                    </div>
                </div>
            )}

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="max-w-[1200px] mx-auto py-8 px-6">
                {/* ── DASHBOARD TAB ── */}
                {activeTab === "dashboard" && (
                    <section className="animate-[fadeIn_0.3s_ease]">
                        {/* Priority Controls */}
                        <div className="mb-6">
                            <h2 className="flex items-center gap-3 text-xl md:text-2xl font-semibold mb-1">
                                <span className={`material-icons ${darkMode ? "text-blue-500" : "text-blue-600"}`}>star</span> Priority Controls
                            </h2>
                            <p className={darkMode ? "text-gray-400 text-sm" : "text-slate-500 text-sm"}>Your configured smart devices</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-5 mb-12">
                            {priorityPins.map((config) => {
                                const isOn = pinState[config.index] === 1;
                                return (
                                    <button
                                        key={config.index}
                                        onClick={() => togglePin(config.index)}
                                        className={`relative overflow-hidden rounded-2xl p-4 md:p-6 min-h-[120px] md:min-h-[140px] flex flex-col items-center justify-center cursor-pointer transition-all duration-[250ms] border
                      ${isOn
                                                ? `${ACTIVE_GRADIENT_MAP[config.type] || ACTIVE_GRADIENT_MAP.default} border-transparent text-slate-900`
                                                : `${darkMode ? "bg-[#1a1a24] border-[#2a2a3a] text-white hover:border-gray-500" : "bg-white border-slate-200 text-slate-800 hover:border-slate-400"} hover:-translate-y-1 hover:shadow-xl`
                                            }
                      active:scale-[0.98] shadow-sm`}
                                    >
                                        <span className={`material-icons text-3xl md:text-4xl mb-2 md:mb-3 transition-all duration-300 ${isOn ? "opacity-100" : "opacity-40"}`}>
                                            {ICON_MAP[config.icon] || "power_settings_new"}
                                        </span>
                                        <span className="font-semibold text-xs md:text-[0.95rem] mb-1 text-center truncate w-full">{config.name}</span>
                                        <span className={`text-[0.7rem] md:text-[0.8rem] font-medium ${isOn ? "text-slate-900/60" : "text-gray-500"}`}>
                                            {isOn ? "ON" : "OFF"}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Expansion Pins */}
                        <div className="mb-6">
                            <h2 className="flex items-center gap-3 text-xl md:text-2xl font-semibold mb-1">
                                <span className={`material-icons ${darkMode ? "text-blue-500" : "text-blue-600"}`}>grid_view</span> Expansion Pins
                            </h2>
                            <p className={darkMode ? "text-gray-400 text-sm" : "text-slate-500 text-sm"}>Additional GPIO controls</p>
                        </div>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 md:gap-3">
                            {standardPins.map((config) => {
                                const isOn = pinState[config.index] === 1;
                                return (
                                    <button
                                        key={config.index}
                                        onClick={() => togglePin(config.index)}
                                        className={`rounded-xl py-3 px-1.5 md:py-4 md:px-2.5 text-[0.65rem] md:text-[0.8rem] text-center cursor-pointer transition-all duration-[250ms] border shadow-sm
                      ${isOn
                                                ? "bg-gradient-to-br from-white to-gray-100 border-transparent text-black"
                                                : `${darkMode ? "bg-[#1a1a24] border-[#2a2a3a] text-gray-400 hover:border-gray-500" : "bg-white border-slate-200 text-slate-500 hover:border-slate-400"} hover:-translate-y-1`
                                            }
                      active:scale-[0.98]`}
                                    >
                                        GP{config.pin}
                                        <br />
                                        <strong className={`block mt-0.5 md:mt-1 ${isOn ? "text-black" : "text-gray-500"}`}>{isOn ? "ON" : "OFF"}</strong>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* ── CONFIGURE TAB ── */}
                {activeTab === "configure" && (
                    <section className="animate-[fadeIn_0.3s_ease]">
                        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h2 className="flex items-center gap-3 text-xl md:text-2xl font-semibold mb-1">
                                    <span className={`material-icons ${darkMode ? "text-blue-500" : "text-blue-600"}`}>tune</span> Settings
                                </h2>
                                <p className={darkMode ? "text-gray-400 text-sm" : "text-slate-500 text-sm"}>Theme and pin customization</p>
                            </div>

                            {/* Theme Toggle */}
                            <div className={`flex items-center gap-1 p-1 rounded-xl border ${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-slate-100 border-slate-200"}`}>
                                <button
                                    onClick={() => setDarkMode(true)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${darkMode ? "bg-blue-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                                >
                                    <span className="material-icons text-[16px]">dark_mode</span> Dark
                                </button>
                                <button
                                    onClick={() => setDarkMode(false)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${!darkMode ? "bg-blue-500 text-white shadow-sm" : "text-gray-400 hover:text-gray-200"}`}
                                >
                                    <span className="material-icons text-[16px]">light_mode</span> Light
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Edit Panel */}
                            <div className={`${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200 shadow-sm"} border rounded-2xl p-5 md:p-6`}>
                                <h3 className="mb-5 text-[1rem] md:text-[1.1rem] font-semibold">Edit Pin Settings</h3>
                                <div className="flex flex-col gap-4">
                                    {/* Pin Select */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className={`text-[0.8rem] md:text-[0.85rem] font-medium ${darkMode ? "text-gray-400" : "text-slate-500"}`}>Select Pin</label>
                                        <select
                                            value={selectedPinIndex}
                                            onChange={(e) => setSelectedPinIndex(parseInt(e.target.value))}
                                            className={`py-3 px-4 rounded-[10px] text-[0.95rem] cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${darkMode ? "bg-[#12121a] border-[#2a2a3a] text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                                        >
                                            {pinMap.map((pin) => (
                                                <option key={pin.index} value={pin.index}>
                                                    GPIO {pin.pin} (Index {pin.index})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Display Name */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className={`text-[0.8rem] md:text-[0.85rem] font-medium ${darkMode ? "text-gray-400" : "text-slate-500"}`}>Display Name</label>
                                        <input
                                            type="text"
                                            value={configName}
                                            onChange={(e) => setConfigName(e.target.value)}
                                            placeholder="e.g., Living Room Light"
                                            className={`py-3 px-4 rounded-[10px] text-[0.95rem] focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${darkMode ? "bg-[#12121a] border-[#2a2a3a] text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                                        />
                                    </div>

                                    {/* Pin Type */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className={`text-[0.8rem] md:text-[0.85rem] font-medium ${darkMode ? "text-gray-400" : "text-slate-500"}`}>Pin Type</label>
                                        <select
                                            value={configType}
                                            onChange={(e) => setConfigType(e.target.value)}
                                            className={`py-3 px-4 rounded-[10px] text-[0.95rem] cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${darkMode ? "bg-[#12121a] border-[#2a2a3a] text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                                        >
                                            {PIN_TYPE_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Icon */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className={`text-[0.8rem] md:text-[0.85rem] font-medium ${darkMode ? "text-gray-400" : "text-slate-500"}`}>Icon</label>
                                        <select
                                            value={configIcon}
                                            onChange={(e) => setConfigIcon(e.target.value)}
                                            className={`py-3 px-4 rounded-[10px] text-[0.95rem] cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${darkMode ? "bg-[#12121a] border-[#2a2a3a] text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                                        >
                                            {PIN_ICON_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        onClick={handleSaveConfig}
                                        className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold text-base py-3.5 px-7 rounded-xl transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-blue-500/20 cursor-pointer border-none mt-2"
                                    >
                                        <span className="material-icons">save</span>
                                        Save Configuration
                                    </button>
                                </div>
                            </div>

                            {/* Current Config Preview */}
                            <div className={`${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200 shadow-sm"} border rounded-2xl p-5 md:p-6`}>
                                <h3 className="mb-5 text-[1rem] md:text-[1.1rem] font-semibold">Active Configurations</h3>
                                <div className="flex flex-col gap-2 max-h-[350px] md:max-h-[400px] overflow-y-auto pr-1">
                                    {configSorted.map((pin) => (
                                        <div key={pin.index} className={`flex justify-between items-center py-3 px-4 rounded-xl border transition-all ${darkMode ? "bg-[#12121a] border-[#2a2a3a] hover:border-gray-600" : "bg-slate-50 border-slate-100 hover:border-slate-300 shadow-sm"}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2.5 h-2.5 rounded-full ${DOT_COLOR_MAP[pin.type] || "bg-gray-500 shadow-sm"}`} />
                                                <div>
                                                    <strong className="block text-[0.85rem] md:text-[0.9rem] font-medium">{pin.name}</strong>
                                                    <span className={`text-[0.75rem] ${darkMode ? "text-gray-500" : "text-slate-400"}`}>
                                                        {pin.type === "default" ? "Standard" : pin.type.replace("-light", " Priority")}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`text-[0.75rem] md:text-[0.8rem] font-bold ${darkMode ? "text-gray-400 bg-[#1a1a24]" : "text-slate-500 bg-white shadow-sm border border-slate-100"} py-1 px-2 rounded-lg`}>GP{pin.pin}</span>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={handleResetConfig}
                                    className={`w-full flex items-center justify-center gap-2 border py-3 px-6 rounded-xl font-medium mt-4 transition-all duration-200 cursor-pointer ${darkMode ? "border-[#2a2a3a] text-gray-400 hover:border-gray-500 hover:text-white" : "border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-800 bg-white shadow-sm"}`}
                                >
                                    <span className="material-icons text-[20px]">restart_alt</span>
                                    Reset to Default
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* ── OVERVIEW TAB ── */}
                {activeTab === "overview" && (
                    <section className="animate-[fadeIn_0.3s_ease]">
                        <div className="mb-6">
                            <h2 className="flex items-center gap-3 text-xl md:text-2xl font-semibold mb-1">
                                <span className={`material-icons ${darkMode ? "text-blue-500" : "text-blue-600"}`}>developer_board</span> ESP32 Pin Overview
                            </h2>
                            <p className={darkMode ? "text-gray-400 text-sm" : "text-slate-500 text-sm"}>Quick reference for GPIO capabilities</p>
                        </div>

                        <div className="flex flex-col gap-6">
                            {/* Safe Pins */}
                            <div className={`${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200 shadow-sm"} border rounded-2xl overflow-hidden`}>
                                <div className={`flex items-center gap-3 px-5 py-4 border-b ${darkMode ? "border-[#2a2a3a] bg-green-500/10" : "border-slate-100 bg-green-50"}`}>
                                    <span className="material-icons text-green-500">check_circle</span>
                                    <h3 className="text-sm md:text-base font-semibold">Safe for General Use</h3>
                                </div>
                                <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px ${darkMode ? "bg-[#2a2a3a]" : "bg-slate-100"}`}>
                                    {safePins.map((pin) => (
                                        <div key={pin.num} className={`flex justify-between items-center py-3 px-4 ${darkMode ? "bg-[#1a1a24]" : "bg-white"} hover:bg-blue-500/5 transition-colors`}>
                                            <span className={`font-semibold text-[0.85rem] md:text-[0.9rem] ${darkMode ? "text-blue-400" : "text-blue-600"}`}>{pin.num}</span>
                                            <span className={`text-[0.75rem] md:text-[0.8rem] ${darkMode ? "text-gray-500" : "text-slate-400"}`}>{pin.desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Caution Pins */}
                            <div className={`${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200 shadow-sm"} border rounded-2xl overflow-hidden`}>
                                <div className={`flex items-center gap-3 px-5 py-4 border-b ${darkMode ? "border-[#2a2a3a] bg-amber-400/10" : "border-slate-100 bg-amber-50"}`}>
                                    <span className="material-icons text-amber-500">warning</span>
                                    <h3 className="text-sm md:text-base font-semibold">Boot Pins - Use with Caution</h3>
                                </div>
                                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-px ${darkMode ? "bg-[#2a2a3a]" : "bg-slate-100"}`}>
                                    {cautionPins.map((pin) => (
                                        <div key={pin.num} className={`flex justify-between items-center py-3 px-4 ${darkMode ? "bg-[#1a1a24]" : "bg-white"} hover:bg-amber-500/5 transition-colors`}>
                                            <span className={`font-semibold text-[0.85rem] md:text-[0.9rem] ${darkMode ? "text-blue-400" : "text-blue-600"}`}>{pin.num}</span>
                                            <span className={`text-[0.75rem] md:text-[0.8rem] ${darkMode ? "text-gray-500" : "text-slate-400"}`}>{pin.desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Danger Pins */}
                            <div className={`${darkMode ? "bg-[#1a1a24] border-[#2a2a3a]" : "bg-white border-slate-200 shadow-sm"} border rounded-2xl overflow-hidden`}>
                                <div className={`flex items-center gap-3 px-5 py-4 border-b ${darkMode ? "border-[#2a2a3a] bg-red-500/10" : "border-slate-100 bg-red-50"}`}>
                                    <span className="material-icons text-red-500">dangerous</span>
                                    <h3 className="text-sm md:text-base font-semibold">Avoid These Pins</h3>
                                </div>
                                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-px ${darkMode ? "bg-[#2a2a3a]" : "bg-slate-100"}`}>
                                    {dangerPins.map((pin) => (
                                        <div key={pin.num} className={`flex justify-between items-center py-3 px-4 ${darkMode ? "bg-[#1a1a24]" : "bg-white"} hover:bg-red-500/5 transition-colors`}>
                                            <span className={`font-semibold text-[0.85rem] md:text-[0.9rem] ${darkMode ? "text-blue-400" : "text-blue-600"}`}>{pin.num}</span>
                                            <span className={`text-[0.75rem] md:text-[0.8rem] ${darkMode ? "text-gray-500" : "text-slate-400"}`}>{pin.desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            {/* ═══ TOAST ═══ */}
            <Toast message={toast.message} type={toast.type} visible={toast.visible} />
        </div>
    );
}
