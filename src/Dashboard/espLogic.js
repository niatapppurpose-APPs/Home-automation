// --- CONFIGURATION ---
// --- CONFIGURATION ---
export const API_KEY = import.meta.env.VITE_API_KEY || "$2a$cfvi";
export const BIN_ID = import.meta.env.VITE_BIN_ID || "69";
export const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

// Default Pin Configuration (matches Arduino pinMap)
export const DEFAULT_PIN_MAP = [
    { index: 0, pin: 0, name: "GPIO 0", type: "default", icon: "power_settings_new" },
    { index: 1, pin: 1, name: "GPIO 1", type: "default", icon: "power_settings_new" },
    { index: 2, pin: 2, name: "GPIO 2", type: "default", icon: "power_settings_new" },
    { index: 3, pin: 3, name: "GPIO 3", type: "default", icon: "power_settings_new" },
    { index: 4, pin: 4, name: "GPIO 4", type: "default", icon: "power_settings_new" },
    { index: 5, pin: 5, name: "Living Room", type: "red-light", icon: "lightbulb" },
    { index: 6, pin: 12, name: "GPIO 12", type: "default", icon: "power_settings_new" },
    { index: 7, pin: 13, name: "GPIO 13", type: "default", icon: "power_settings_new" },
    { index: 8, pin: 14, name: "GPIO 14", type: "default", icon: "power_settings_new" },
    { index: 9, pin: 15, name: "GPIO 15", type: "default", icon: "power_settings_new" },
    { index: 10, pin: 16, name: "GPIO 16", type: "default", icon: "power_settings_new" },
    { index: 11, pin: 17, name: "Bedroom", type: "blue-light", icon: "bed" },
    { index: 12, pin: 18, name: "GPIO 18", type: "default", icon: "power_settings_new" },
    { index: 13, pin: 19, name: "GPIO 19", type: "default", icon: "power_settings_new" },
    { index: 14, pin: 21, name: "GPIO 21", type: "default", icon: "power_settings_new" },
    { index: 15, pin: 22, name: "Kitchen", type: "green-light", icon: "restaurant" },
    { index: 16, pin: 23, name: "GPIO 23", type: "default", icon: "power_settings_new" },
    { index: 17, pin: 25, name: "GPIO 25", type: "default", icon: "power_settings_new" },
    { index: 18, pin: 26, name: "GPIO 26", type: "default", icon: "power_settings_new" },
    { index: 19, pin: 27, name: "GPIO 27", type: "default", icon: "power_settings_new" },
    { index: 20, pin: 32, name: "GPIO 32", type: "default", icon: "power_settings_new" },
    { index: 21, pin: 33, name: "GPIO 33", type: "default", icon: "power_settings_new" },
];

// Icon mapping for Material Icons display
export const ICON_MAP = {
    lightbulb: "lightbulb",
    bed: "bed",
    restaurant: "restaurant",
    living: "weekend",
    garage: "garage",
    yard: "yard",
    power_settings_new: "power_settings_new",
    air: "air",
    tv: "tv",
};

// Pin icon options for the config form
export const PIN_ICON_OPTIONS = [
    { value: "lightbulb", label: "💡 Light Bulb" },
    { value: "bed", label: "🛏️ Bedroom" },
    { value: "restaurant", label: "🍳 Kitchen" },
    { value: "living", label: "🛋️ Living Room" },
    { value: "garage", label: "🚗 Garage" },
    { value: "yard", label: "🌳 Garden" },
    { value: "power_settings_new", label: "⚡ Power" },
    { value: "air", label: "❄️ AC/Fan" },
    { value: "tv", label: "📺 TV/Entertainment" },
];

// Pin type options for the config form
export const PIN_TYPE_OPTIONS = [
    { value: "default", label: "Standard (Gray)" },
    { value: "red-light", label: "Priority - Red" },
    { value: "blue-light", label: "Priority - Blue" },
    { value: "green-light", label: "Priority - Green" },
    { value: "yellow-light", label: "Priority - Yellow" },
    { value: "purple-light", label: "Priority - Purple" },
];

// --- CLOUD SYNC ---
export async function savePinState(pinState) {
    const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "X-Master-Key": API_KEY,
        },
        body: JSON.stringify({ pins: pinState }),
    });

    if (!response.ok) {
        throw new Error("API Error");
    }
    return response;
}

export async function fetchPinState() {
    const response = await fetch(API_URL + "/latest", {
        headers: { "X-Master-Key": API_KEY },
    });

    const data = await response.json();

    if (data.record && data.record.pins) {
        return data.record.pins;
    }
    return null;
}

// --- LOCAL STORAGE HELPERS ---
export function loadPinConfig() {
    const saved = localStorage.getItem("pinConfig");
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_PIN_MAP));
}

export function savePinConfig(pinMap) {
    localStorage.setItem("pinConfig", JSON.stringify(pinMap));
}

export function getHasSeenWelcome() {
    return localStorage.getItem("hasSeenWelcome") === "true";
}

export function setHasSeenWelcome() {
    localStorage.setItem("hasSeenWelcome", "true");
}

// --- PIN DATA HELPERS ---
export function getSortedPins(pinMap) {
    return [...pinMap].sort((a, b) => {
        if (a.type !== "default" && b.type === "default") return -1;
        if (a.type === "default" && b.type !== "default") return 1;
        return a.index - b.index;
    });
}

export function getPriorityPins(pinMap) {
    return pinMap.filter((p) => p.type !== "default");
}

// --- COLOR MAP for active card gradients ---
export const ACTIVE_GRADIENT_MAP = {
    "red-light": "bg-gradient-to-br from-red-500 to-red-600 shadow-[0_10px_40px_rgba(239,68,68,0.4)]",
    "blue-light": "bg-gradient-to-br from-blue-500 to-blue-600 shadow-[0_10px_40px_rgba(59,130,246,0.4)]",
    "green-light": "bg-gradient-to-br from-green-500 to-green-600 shadow-[0_10px_40px_rgba(34,197,94,0.4)]",
    "yellow-light": "bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_10px_40px_rgba(245,158,11,0.4)]",
    "purple-light": "bg-gradient-to-br from-violet-500 to-violet-600 shadow-[0_10px_40px_rgba(139,92,246,0.4)]",
    default: "bg-gradient-to-br from-white to-gray-200 shadow-[0_10px_40px_rgba(255,255,255,0.2)]",
};

// Color dot map for config items
export const DOT_COLOR_MAP = {
    "red-light": "bg-red-500",
    "blue-light": "bg-blue-500",
    "green-light": "bg-green-500",
    "yellow-light": "bg-amber-400",
    "purple-light": "bg-violet-500",
    default: "bg-gray-500",
};
