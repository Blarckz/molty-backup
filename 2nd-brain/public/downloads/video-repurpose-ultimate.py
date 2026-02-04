#!/usr/bin/env python3
"""
🎬 ULTIMATE VIDEO REPURPOSE TOOL
Full GUI with all settings for making videos unique for IG reupload

Requirements: 
  - Python 3.8+
  - ffmpeg in PATH (choco install ffmpeg on Windows)
  
Features:
  - Visual: speed, crop, zoom, rotation, mirror, color, noise, blur
  - Audio: pitch, volume, background noise  
  - Metadata: strip/randomize device, date, GPS
  - Presets: Conservative, Medium, Aggressive
  - Batch processing with progress
"""

import subprocess
import random
import os
import sys
import json
from datetime import datetime, timedelta
import tkinter as tk
from tkinter import filedialog, messagebox, ttk
import threading

# === DEFAULT CONFIG ===
OUTPUT_DIR = r"C:\Users\petar\OneDrive\Documents\Ker\reps"

DEVICES = [
    "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 14 Pro", "iPhone 14",
    "iPhone 13 Pro", "iPhone 13", "Samsung Galaxy S24 Ultra", "Samsung Galaxy S24",
    "Samsung Galaxy S23", "Google Pixel 8 Pro", "Google Pixel 8", "OnePlus 12",
]

SOFTWARE = ["Instagram", "CapCut", "InShot", "Adobe Premiere Rush", "VN Video Editor", "KineMaster"]

PRESETS = {
    "Conservative": {
        "speed_enabled": True, "speed_min": 1.01, "speed_max": 1.03,
        "crop_enabled": True, "crop_min": 0.5, "crop_max": 2.0,
        "zoom_enabled": False, "zoom_min": 1.0, "zoom_max": 1.02,
        "rotation_enabled": False, "rotation_min": 0, "rotation_max": 0.5,
        "mirror_enabled": False, "mirror_chance": 0,
        "brightness_enabled": True, "brightness_min": -3, "brightness_max": 5,
        "contrast_enabled": False, "contrast_min": -3, "contrast_max": 3,
        "saturation_enabled": True, "saturation_min": -5, "saturation_max": 8,
        "hue_enabled": False, "hue_min": -3, "hue_max": 3,
        "noise_enabled": True, "noise_min": 3, "noise_max": 8,
        "blur_edge_enabled": False, "blur_edge_strength": 5,
        "pitch_enabled": False, "pitch_min": -1, "pitch_max": 1,
        "volume_enabled": False, "volume_min": -2, "volume_max": 2,
        "bitrate_enabled": True, "bitrate_min": 4.0, "bitrate_max": 5.5,
        "metadata_randomize": True,
    },
    "Medium": {
        "speed_enabled": True, "speed_min": 1.02, "speed_max": 1.04,
        "crop_enabled": True, "crop_min": 1.0, "crop_max": 3.0,
        "zoom_enabled": True, "zoom_min": 1.01, "zoom_max": 1.03,
        "rotation_enabled": True, "rotation_min": 0.3, "rotation_max": 1.0,
        "mirror_enabled": False, "mirror_chance": 10,
        "brightness_enabled": True, "brightness_min": -5, "brightness_max": 8,
        "contrast_enabled": True, "contrast_min": -5, "contrast_max": 5,
        "saturation_enabled": True, "saturation_min": -8, "saturation_max": 12,
        "hue_enabled": True, "hue_min": -5, "hue_max": 5,
        "noise_enabled": True, "noise_min": 5, "noise_max": 12,
        "blur_edge_enabled": True, "blur_edge_strength": 8,
        "pitch_enabled": True, "pitch_min": -2, "pitch_max": 2,
        "volume_enabled": True, "volume_min": -3, "volume_max": 3,
        "bitrate_enabled": True, "bitrate_min": 3.5, "bitrate_max": 5.5,
        "metadata_randomize": True,
    },
    "Aggressive": {
        "speed_enabled": True, "speed_min": 1.03, "speed_max": 1.06,
        "crop_enabled": True, "crop_min": 2.0, "crop_max": 5.0,
        "zoom_enabled": True, "zoom_min": 1.02, "zoom_max": 1.05,
        "rotation_enabled": True, "rotation_min": 0.5, "rotation_max": 2.0,
        "mirror_enabled": True, "mirror_chance": 30,
        "brightness_enabled": True, "brightness_min": -8, "brightness_max": 10,
        "contrast_enabled": True, "contrast_min": -8, "contrast_max": 8,
        "saturation_enabled": True, "saturation_min": -12, "saturation_max": 15,
        "hue_enabled": True, "hue_min": -8, "hue_max": 8,
        "noise_enabled": True, "noise_min": 8, "noise_max": 18,
        "blur_edge_enabled": True, "blur_edge_strength": 15,
        "pitch_enabled": True, "pitch_min": -3, "pitch_max": 3,
        "volume_enabled": True, "volume_min": -5, "volume_max": 5,
        "bitrate_enabled": True, "bitrate_min": 3.0, "bitrate_max": 6.0,
        "metadata_randomize": True,
    },
}

def random_date(days_back=14):
    delta = timedelta(days=random.randint(0, days_back), 
                      hours=random.randint(6, 22),
                      minutes=random.randint(0, 59))
    return (datetime.now() - delta).strftime("%Y-%m-%dT%H:%M:%S")

def get_video_info(path):
    """Get original video bitrate and info using ffprobe."""
    try:
        cmd = [
            "ffprobe", "-v", "quiet", "-print_format", "json",
            "-show_format", "-show_streams", path
        ]
        flags = subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0
        result = subprocess.run(cmd, capture_output=True, text=True, creationflags=flags)
        if result.returncode == 0:
            info = json.loads(result.stdout)
            # Get video bitrate
            bitrate = None
            for stream in info.get("streams", []):
                if stream.get("codec_type") == "video":
                    bitrate = int(stream.get("bit_rate", 0)) // 1000  # kbps
                    break
            if not bitrate:
                bitrate = int(info.get("format", {}).get("bit_rate", 0)) // 1000
            return {"bitrate_kbps": bitrate if bitrate else 5000}
    except:
        pass
    return {"bitrate_kbps": 5000}  # Default 5Mbps

def generate_variant(input_path, output_path, variant_num, settings, log_func, original_info=None):
    """Generate one unique variant based on settings."""
    
    vf_filters = []
    af_filters = []
    fps_filter = None
    
    # Get original quality info
    if original_info is None:
        original_info = get_video_info(input_path)
    
    # === SPEED ===
    speed = 1.0
    if settings.get("speed_enabled"):
        speed = random.uniform(settings["speed_min"], settings["speed_max"])
        vf_filters.append(f"setpts=PTS/{speed}")
        af_filters.append(f"atempo={speed}")
    
    # === CROP (percentage from each edge) ===
    if settings.get("crop_enabled"):
        crop_pct = random.uniform(settings["crop_min"], settings["crop_max"]) / 100
        ct = random.uniform(0, crop_pct)
        cb = random.uniform(0, crop_pct)
        cl = random.uniform(0, crop_pct)
        cr = random.uniform(0, crop_pct)
        vf_filters.append(f"crop=iw*{1-cl-cr}:ih*{1-ct-cb}:iw*{cl}:ih*{ct}")
    
    # === ZOOM ===
    if settings.get("zoom_enabled"):
        zoom = random.uniform(settings["zoom_min"], settings["zoom_max"])
        vf_filters.append(f"scale=iw*{zoom}:ih*{zoom}")
    
    # === ROTATION ===
    if settings.get("rotation_enabled"):
        angle = random.uniform(settings["rotation_min"], settings["rotation_max"])
        if random.choice([True, False]):
            angle = -angle
        vf_filters.append(f"rotate={angle}*PI/180:fillcolor=black")
    
    # === MIRROR ===
    if settings.get("mirror_enabled") and random.randint(0, 100) < settings.get("mirror_chance", 0):
        vf_filters.append("hflip")
    
    # === SCALE TO 1080x1920 ===
    vf_filters.append("scale=1080:1920:force_original_aspect_ratio=decrease")
    vf_filters.append("pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black")
    
    # === COLOR ADJUSTMENTS ===
    eq_parts = []
    if settings.get("brightness_enabled"):
        b = random.uniform(settings["brightness_min"], settings["brightness_max"]) / 100
        eq_parts.append(f"brightness={b}")
    if settings.get("contrast_enabled"):
        c = 1 + random.uniform(settings["contrast_min"], settings["contrast_max"]) / 100
        eq_parts.append(f"contrast={c}")
    if settings.get("saturation_enabled"):
        s = 1 + random.uniform(settings["saturation_min"], settings["saturation_max"]) / 100
        eq_parts.append(f"saturation={s}")
    if eq_parts:
        vf_filters.append(f"eq={':'.join(eq_parts)}")
    
    # === HUE ===
    if settings.get("hue_enabled"):
        h = random.uniform(settings["hue_min"], settings["hue_max"])
        vf_filters.append(f"hue=h={h}")
    
    # === NOISE ===
    if settings.get("noise_enabled"):
        n = random.randint(int(settings["noise_min"]), int(settings["noise_max"]))
        vf_filters.append(f"noise=alls={n}:allf=t")
    
    # === BLUR EDGES (vignette-like) ===
    if settings.get("blur_edge_enabled"):
        strength = settings.get("blur_edge_strength", 10) / 100
        vf_filters.append(f"vignette=PI/4*{strength}")
    
    # === AUDIO PITCH ===
    if settings.get("pitch_enabled") and not settings.get("speed_enabled"):
        pitch = 1 + random.uniform(settings["pitch_min"], settings["pitch_max"]) / 100
        af_filters.append(f"asetrate=44100*{pitch},aresample=44100")
    
    # === AUDIO VOLUME ===
    if settings.get("volume_enabled"):
        vol = random.uniform(settings["volume_min"], settings["volume_max"])
        af_filters.append(f"volume={1 + vol/100}")
    
    # === INFRASOUND OVERLAY (bypasses audio fingerprint) ===
    if settings.get("infrasound_enabled", False):
        # Add 1Hz sine wave at low amplitude - inaudible but changes audio hash
        freq = random.uniform(0.5, 2.0)  # 0.5-2Hz infrasound
        af_filters.append(f"aeval=val(0)+0.02*sin({freq}*2*PI*t):c=same")
    
    # === METADATA ===
    metadata_args = ["-map_metadata", "-1"]
    if settings.get("metadata_randomize"):
        device = random.choice(DEVICES)
        software = random.choice(SOFTWARE)
        creation_date = random_date()
        metadata_args.extend([
            "-metadata", f"creation_time={creation_date}",
            "-metadata", f"encoder={software}",
            "-metadata", f"comment=Filmed on {device}",
        ])
    
    # === BITRATE / QUALITY ===
    quality_args = []
    if settings.get("match_quality", False):
        # Use CRF for quality matching + original bitrate as max
        orig_br = original_info.get("bitrate_kbps", 5000)
        crf = random.randint(17, 20)  # High quality range
        quality_args = ["-crf", str(crf), "-maxrate", f"{orig_br}k", "-bufsize", f"{orig_br*2}k"]
        bitrate_str = f"CRF{crf}"
    elif settings.get("bitrate_enabled"):
        br = random.uniform(settings["bitrate_min"], settings["bitrate_max"])
        quality_args = ["-b:v", f"{br:.1f}M"]
        bitrate_str = f"{br:.1f}M"
    else:
        quality_args = ["-crf", "18"]  # Default high quality
        bitrate_str = "CRF18"
    
    # === COLORSPACE MATRIX CHANGE (subtle color shift, defeats hash) ===
    colorspace_filter = None
    if settings.get("colorspace_change_enabled", False):
        # Switch between BT.601 and BT.709 color matrices
        matrices = ["bt470bg", "bt709", "smpte170m"]
        matrix = random.choice(matrices)
        colorspace_filter = f"colormatrix=bt709:{matrix}"
        vf_filters.append(colorspace_filter)
    
    # Add FPS filter at the end if enabled
    if fps_filter:
        vf_filters.append(fps_filter)
    
    # Build filter strings
    vf = ",".join(vf_filters) if vf_filters else None
    af = ",".join(af_filters) if af_filters else None
    
    log_func(f"🎬 V{variant_num}: speed={speed:.3f}x, quality={bitrate_str}")
    
    # === RANDOM START OFFSET (changes first frame/thumbnail) ===
    start_offset = 0
    if settings.get("random_start_enabled", False):
        start_offset = random.uniform(0.05, settings.get("random_start_max", 0.3))
    
    # === FRAME RATE CHANGE (confuses temporal sampling) ===
    fps_filter = None
    if settings.get("fps_change_enabled", False):
        # Slight FPS change: 29.97, 30, 30.03, etc
        fps_options = [29.97, 30, 30.03, 25, 24.97, 25.03]
        fps = random.choice(fps_options)
        fps_filter = f"fps={fps}"
    
    # === PIXEL SHIFT (1px border - shifts all pixels) ===
    if settings.get("pixel_shift_enabled", False):
        shift_x = random.randint(1, 3)
        shift_y = random.randint(1, 3)
        vf_filters.append(f"pad=iw+{shift_x*2}:ih+{shift_y*2}:{shift_x}:{shift_y}:black")
        vf_filters.append(f"crop=iw-{shift_x*2}:ih-{shift_y*2}")
    
    # === BUILD FFMPEG COMMAND ===
    cmd = ["ffmpeg", "-y"]
    if start_offset > 0:
        cmd.extend(["-ss", f"{start_offset:.3f}"])
    cmd.extend(["-i", input_path])
    if vf:
        cmd.extend(["-vf", vf])
    if af:
        cmd.extend(["-af", af])
    cmd.extend(["-c:v", "libx264", "-preset", "medium"])
    
    # === GOP/KEYFRAME RANDOMIZATION ===
    if settings.get("gop_random_enabled", False):
        # Random keyframe interval between 24-72 frames
        gop = random.randint(24, 72)
        cmd.extend(["-g", str(gop), "-keyint_min", str(gop//2)])
    
    cmd.extend(quality_args)
    cmd.extend(["-c:a", "aac", "-b:a", "192k"])
    cmd.extend(metadata_args)
    cmd.extend(["-movflags", "+faststart", output_path])
    
    try:
        flags = subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0
        result = subprocess.run(cmd, capture_output=True, text=True, creationflags=flags)
        if result.returncode == 0:
            size_mb = os.path.getsize(output_path) / (1024*1024)
            log_func(f"   ✅ {os.path.basename(output_path)} ({size_mb:.1f}MB)")
            return True
        else:
            log_func(f"   ❌ FFmpeg error: {result.stderr[-100:]}")
            return False
    except FileNotFoundError:
        log_func("   ❌ FFmpeg not found!")
        return False


class UltimateRepurposeApp:
    def __init__(self, root):
        self.root = root
        self.root.title("🎬 Ultimate Video Repurpose Tool")
        self.root.geometry("900x750")
        
        self.settings = dict(PRESETS["Medium"])
        self.processing = False
        
        self.create_ui()
        
    def create_ui(self):
        # Main container with scrollbar
        main_frame = ttk.Frame(self.root)
        main_frame.pack(fill="both", expand=True, padx=10, pady=5)
        
        # === TOP: File selection ===
        file_frame = ttk.LabelFrame(main_frame, text="📁 Files", padding=10)
        file_frame.pack(fill="x", pady=5)
        
        ttk.Label(file_frame, text="Input:").grid(row=0, column=0, sticky="w")
        self.input_var = tk.StringVar()
        self.input_files = []  # Store multiple files
        ttk.Entry(file_frame, textvariable=self.input_var, width=60).grid(row=0, column=1, padx=5)
        ttk.Button(file_frame, text="Browse", command=self.browse_input).grid(row=0, column=2)
        
        ttk.Label(file_frame, text="Output Dir:").grid(row=1, column=0, sticky="w", pady=(5,0))
        self.output_var = tk.StringVar(value=OUTPUT_DIR)
        ttk.Entry(file_frame, textvariable=self.output_var, width=60).grid(row=1, column=1, padx=5, pady=(5,0))
        ttk.Button(file_frame, text="Browse", command=self.browse_output).grid(row=1, column=2, pady=(5,0))
        
        ttk.Label(file_frame, text="Variants:").grid(row=2, column=0, sticky="w", pady=(5,0))
        self.count_var = tk.IntVar(value=50)
        ttk.Spinbox(file_frame, from_=1, to=100, textvariable=self.count_var, width=10).grid(row=2, column=1, sticky="w", padx=5, pady=(5,0))
        
        # === PRESETS ===
        preset_frame = ttk.LabelFrame(main_frame, text="⚡ Presets", padding=10)
        preset_frame.pack(fill="x", pady=5)
        
        for preset in PRESETS:
            ttk.Button(preset_frame, text=preset, command=lambda p=preset: self.load_preset(p)).pack(side="left", padx=5)
        ttk.Button(preset_frame, text="💾 Save Current", command=self.save_settings).pack(side="right", padx=5)
        ttk.Button(preset_frame, text="📂 Load", command=self.load_settings).pack(side="right", padx=5)
        
        # === SETTINGS NOTEBOOK ===
        notebook = ttk.Notebook(main_frame)
        notebook.pack(fill="both", expand=True, pady=5)
        
        # --- VIDEO TAB ---
        video_tab = ttk.Frame(notebook, padding=10)
        notebook.add(video_tab, text="🎥 Video")
        
        self.create_setting_row(video_tab, 0, "speed", "Speed", 1.00, 1.10, decimals=2)
        self.create_setting_row(video_tab, 1, "crop", "Crop (%)", 0, 10, decimals=1)
        self.create_setting_row(video_tab, 2, "zoom", "Zoom", 1.00, 1.10, decimals=2)
        self.create_setting_row(video_tab, 3, "rotation", "Rotation (°)", 0, 5, decimals=1)
        
        mirror_frame = ttk.Frame(video_tab)
        mirror_frame.grid(row=4, column=0, columnspan=6, sticky="w", pady=2)
        self.mirror_enabled = tk.BooleanVar(value=self.settings.get("mirror_enabled", False))
        ttk.Checkbutton(mirror_frame, text="Mirror (horizontal flip)", variable=self.mirror_enabled).pack(side="left")
        ttk.Label(mirror_frame, text="Chance %:").pack(side="left", padx=(20,5))
        self.mirror_chance = tk.IntVar(value=self.settings.get("mirror_chance", 20))
        ttk.Spinbox(mirror_frame, from_=0, to=100, textvariable=self.mirror_chance, width=5).pack(side="left")
        
        # Random start offset (changes thumbnail)
        start_frame = ttk.Frame(video_tab)
        start_frame.grid(row=5, column=0, columnspan=6, sticky="w", pady=5)
        self.random_start_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(start_frame, text="🎬 Random Start Offset - CHANGES THUMBNAIL", 
                        variable=self.random_start_var).pack(side="left")
        ttk.Label(start_frame, text="Max (sec):").pack(side="left", padx=(20,5))
        self.random_start_max = tk.DoubleVar(value=0.3)
        ttk.Spinbox(start_frame, from_=0.05, to=1.0, textvariable=self.random_start_max, 
                    width=6, increment=0.05).pack(side="left")
        
        # --- COLOR TAB ---
        color_tab = ttk.Frame(notebook, padding=10)
        notebook.add(color_tab, text="🎨 Color")
        
        self.create_setting_row(color_tab, 0, "brightness", "Brightness (%)", -20, 20)
        self.create_setting_row(color_tab, 1, "contrast", "Contrast (%)", -20, 20)
        self.create_setting_row(color_tab, 2, "saturation", "Saturation (%)", -20, 20)
        self.create_setting_row(color_tab, 3, "hue", "Hue Shift (°)", -15, 15)
        self.create_setting_row(color_tab, 4, "noise", "Noise", 0, 30)
        
        blur_frame = ttk.Frame(color_tab)
        blur_frame.grid(row=5, column=0, columnspan=6, sticky="w", pady=2)
        self.blur_enabled = tk.BooleanVar(value=self.settings.get("blur_edge_enabled", False))
        ttk.Checkbutton(blur_frame, text="Edge Blur/Vignette", variable=self.blur_enabled).pack(side="left")
        ttk.Label(blur_frame, text="Strength:").pack(side="left", padx=(20,5))
        self.blur_strength = tk.IntVar(value=self.settings.get("blur_edge_strength", 10))
        ttk.Spinbox(blur_frame, from_=1, to=50, textvariable=self.blur_strength, width=5).pack(side="left")
        
        # --- AUDIO TAB ---
        audio_tab = ttk.Frame(notebook, padding=10)
        notebook.add(audio_tab, text="🔊 Audio")
        
        self.create_setting_row(audio_tab, 0, "pitch", "Pitch (%)", -5, 5)
        self.create_setting_row(audio_tab, 1, "volume", "Volume (%)", -10, 10)
        
        ttk.Label(audio_tab, text="Note: Pitch is ignored if Speed is enabled (speed affects both)", 
                  foreground="gray").grid(row=2, column=0, columnspan=6, pady=5)
        
        ttk.Separator(audio_tab, orient="horizontal").grid(row=3, column=0, columnspan=6, sticky="ew", pady=10)
        
        # Infrasound option (bypasses audio fingerprint)
        infra_frame = ttk.Frame(audio_tab)
        infra_frame.grid(row=4, column=0, columnspan=6, sticky="w", pady=5)
        self.infrasound_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(infra_frame, text="🔊 Add Infrasound (0.5-2Hz) - BYPASSES AUDIO FINGERPRINT", 
                        variable=self.infrasound_var).pack(side="left")
        
        ttk.Label(audio_tab, text="Adds inaudible low-frequency tone that breaks audio hash matching", 
                  foreground="green").grid(row=5, column=0, columnspan=6, sticky="w")
        
        # --- TECHNICAL TAB ---
        tech_tab = ttk.Frame(notebook, padding=10)
        notebook.add(tech_tab, text="⚙️ Technical")
        
        # Match original quality option
        quality_frame = ttk.Frame(tech_tab)
        quality_frame.grid(row=0, column=0, columnspan=6, sticky="w", pady=5)
        self.match_quality_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(quality_frame, text="✨ Match Original Quality (recommended)", 
                        variable=self.match_quality_var, command=self.toggle_bitrate).pack(side="left")
        
        ttk.Label(tech_tab, text="Uses CRF encoding to maintain original video quality", 
                  foreground="gray").grid(row=1, column=0, columnspan=6, sticky="w")
        
        ttk.Separator(tech_tab, orient="horizontal").grid(row=2, column=0, columnspan=6, sticky="ew", pady=10)
        
        ttk.Label(tech_tab, text="Or set custom bitrate:").grid(row=3, column=0, columnspan=6, sticky="w")
        self.create_setting_row(tech_tab, 4, "bitrate", "Bitrate (Mbps)", 2.0, 8.0, decimals=1)
        
        ttk.Separator(tech_tab, orient="horizontal").grid(row=5, column=0, columnspan=6, sticky="ew", pady=10)
        
        meta_frame = ttk.Frame(tech_tab)
        meta_frame.grid(row=6, column=0, columnspan=6, sticky="w", pady=5)
        self.metadata_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(meta_frame, text="Randomize Metadata (device, date, software)", variable=self.metadata_var).pack(side="left")
        
        ttk.Label(tech_tab, text="Metadata will be randomized with realistic iPhone/Samsung/Pixel devices", 
                  foreground="gray").grid(row=7, column=0, columnspan=6)
        
        # --- ADVANCED TAB (TIER 3 NICHE TECHNIQUES) ---
        adv_tab = ttk.Frame(notebook, padding=10)
        notebook.add(adv_tab, text="🔬 Advanced")
        
        ttk.Label(adv_tab, text="TIER 3: Niche techniques from deep research on PDQ/TMK+PDQF", 
                  font=("", 9, "bold")).grid(row=0, column=0, columnspan=2, sticky="w", pady=(0,10))
        
        # Frame rate change
        self.fps_change_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(adv_tab, text="🎞️ Frame Rate Variation (29.97/30/30.03fps)", 
                        variable=self.fps_change_var).grid(row=1, column=0, sticky="w", pady=2)
        ttk.Label(adv_tab, text="Confuses temporal sampling in TMK hash", 
                  foreground="gray").grid(row=1, column=1, sticky="w", padx=10)
        
        # Colorspace matrix change
        self.colorspace_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(adv_tab, text="🎨 Colorspace Matrix Change (BT.601↔BT.709)", 
                        variable=self.colorspace_var).grid(row=2, column=0, sticky="w", pady=2)
        ttk.Label(adv_tab, text="Subtle color shift, defeats DCT hash", 
                  foreground="gray").grid(row=2, column=1, sticky="w", padx=10)
        
        # GOP randomization
        self.gop_random_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(adv_tab, text="🔑 GOP/Keyframe Randomization (24-72 frames)", 
                        variable=self.gop_random_var).grid(row=3, column=0, sticky="w", pady=2)
        ttk.Label(adv_tab, text="Different I-frame positions per variant", 
                  foreground="gray").grid(row=3, column=1, sticky="w", padx=10)
        
        # Pixel shift
        self.pixel_shift_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(adv_tab, text="📐 Pixel Shift (1-3px invisible border)", 
                        variable=self.pixel_shift_var).grid(row=4, column=0, sticky="w", pady=2)
        ttk.Label(adv_tab, text="Shifts ALL pixels, changes every DCT block", 
                  foreground="gray").grid(row=4, column=1, sticky="w", padx=10)
        
        ttk.Separator(adv_tab, orient="horizontal").grid(row=5, column=0, columnspan=2, sticky="ew", pady=15)
        
        ttk.Label(adv_tab, text="💡 These techniques target Facebook/Meta's TMK+PDQF algorithm", 
                  foreground="green").grid(row=6, column=0, columnspan=2, sticky="w")
        ttk.Label(adv_tab, text="Research source: hackerfactor.com, arxiv papers on perceptual hashing", 
                  foreground="gray").grid(row=7, column=0, columnspan=2, sticky="w")
        
        # === GENERATE BUTTON ===
        btn_frame = ttk.Frame(main_frame)
        btn_frame.pack(fill="x", pady=10)
        
        self.gen_btn = ttk.Button(btn_frame, text="🚀 GENERATE VARIANTS", command=self.start_processing)
        self.gen_btn.pack(side="left", padx=5)
        
        self.progress = ttk.Progressbar(btn_frame, mode='determinate', length=300)
        self.progress.pack(side="left", padx=10)
        
        self.status_var = tk.StringVar(value="Ready")
        ttk.Label(btn_frame, textvariable=self.status_var).pack(side="left")
        
        # === LOG ===
        log_frame = ttk.LabelFrame(main_frame, text="📋 Log", padding=5)
        log_frame.pack(fill="both", expand=True, pady=5)
        
        self.log_text = tk.Text(log_frame, height=8, bg="#1a1a2e", fg="#00ff88", font=("Consolas", 9))
        self.log_text.pack(fill="both", expand=True)
        
    def create_setting_row(self, parent, row, key, label, min_val, max_val, decimals=0):
        """Create a settings row with enable checkbox and min/max spinboxes."""
        enabled_var = tk.BooleanVar(value=self.settings.get(f"{key}_enabled", True))
        setattr(self, f"{key}_enabled", enabled_var)
        
        min_var = tk.DoubleVar(value=self.settings.get(f"{key}_min", min_val))
        max_var = tk.DoubleVar(value=self.settings.get(f"{key}_max", max_val))
        setattr(self, f"{key}_min", min_var)
        setattr(self, f"{key}_max", max_var)
        
        ttk.Checkbutton(parent, variable=enabled_var).grid(row=row, column=0)
        ttk.Label(parent, text=label, width=15).grid(row=row, column=1, sticky="w")
        ttk.Label(parent, text="Min:").grid(row=row, column=2)
        
        inc = 0.01 if decimals == 2 else (0.1 if decimals == 1 else 1)
        ttk.Spinbox(parent, from_=min_val, to=max_val, textvariable=min_var, width=8, increment=inc).grid(row=row, column=3, padx=2)
        ttk.Label(parent, text="Max:").grid(row=row, column=4)
        ttk.Spinbox(parent, from_=min_val, to=max_val, textvariable=max_var, width=8, increment=inc).grid(row=row, column=5, padx=2)
        
    def toggle_bitrate(self):
        """Disable bitrate settings when match quality is enabled."""
        if self.match_quality_var.get():
            self.bitrate_enabled.set(False)
            
    def browse_input(self):
        files = filedialog.askopenfilenames(filetypes=[("Video", "*.mp4 *.mov *.avi *.mkv"), ("All", "*.*")])
        if files:
            self.input_files = list(files)
            if len(files) == 1:
                self.input_var.set(files[0])
                info = get_video_info(files[0])
                self.log(f"📊 Original: {info['bitrate_kbps']}kbps")
            else:
                self.input_var.set(f"[{len(files)} videos selected]")
                self.log(f"📁 Selected {len(files)} videos for batch processing")
            
    def browse_output(self):
        d = filedialog.askdirectory()
        if d:
            self.output_var.set(d)
            
    def load_preset(self, name):
        self.settings = dict(PRESETS[name])
        self.update_ui_from_settings()
        self.log(f"✅ Loaded preset: {name}")
        
    def update_ui_from_settings(self):
        for key in ["speed", "crop", "zoom", "rotation", "brightness", "contrast", "saturation", "hue", "noise", "pitch", "volume", "bitrate"]:
            if hasattr(self, f"{key}_enabled"):
                getattr(self, f"{key}_enabled").set(self.settings.get(f"{key}_enabled", False))
            if hasattr(self, f"{key}_min"):
                getattr(self, f"{key}_min").set(self.settings.get(f"{key}_min", 0))
            if hasattr(self, f"{key}_max"):
                getattr(self, f"{key}_max").set(self.settings.get(f"{key}_max", 0))
        
        self.mirror_enabled.set(self.settings.get("mirror_enabled", False))
        self.mirror_chance.set(self.settings.get("mirror_chance", 20))
        self.blur_enabled.set(self.settings.get("blur_edge_enabled", False))
        self.blur_strength.set(self.settings.get("blur_edge_strength", 10))
        self.metadata_var.set(self.settings.get("metadata_randomize", True))
        
    def get_settings_from_ui(self):
        s = {}
        for key in ["speed", "crop", "zoom", "rotation", "brightness", "contrast", "saturation", "hue", "noise", "pitch", "volume", "bitrate"]:
            if hasattr(self, f"{key}_enabled"):
                s[f"{key}_enabled"] = getattr(self, f"{key}_enabled").get()
            if hasattr(self, f"{key}_min"):
                s[f"{key}_min"] = getattr(self, f"{key}_min").get()
            if hasattr(self, f"{key}_max"):
                s[f"{key}_max"] = getattr(self, f"{key}_max").get()
        
        s["mirror_enabled"] = self.mirror_enabled.get()
        s["mirror_chance"] = self.mirror_chance.get()
        s["blur_edge_enabled"] = self.blur_enabled.get()
        s["blur_edge_strength"] = self.blur_strength.get()
        s["metadata_randomize"] = self.metadata_var.get()
        s["match_quality"] = self.match_quality_var.get()
        s["infrasound_enabled"] = self.infrasound_var.get()
        s["random_start_enabled"] = self.random_start_var.get()
        s["random_start_max"] = self.random_start_max.get()
        # Advanced options
        s["fps_change_enabled"] = self.fps_change_var.get()
        s["colorspace_change_enabled"] = self.colorspace_var.get()
        s["gop_random_enabled"] = self.gop_random_var.get()
        s["pixel_shift_enabled"] = self.pixel_shift_var.get()
        return s
    
    def save_settings(self):
        f = filedialog.asksaveasfilename(defaultextension=".json", filetypes=[("JSON", "*.json")])
        if f:
            with open(f, "w") as fp:
                json.dump(self.get_settings_from_ui(), fp, indent=2)
            self.log(f"💾 Settings saved: {f}")
            
    def load_settings(self):
        f = filedialog.askopenfilename(filetypes=[("JSON", "*.json")])
        if f:
            with open(f) as fp:
                self.settings = json.load(fp)
            self.update_ui_from_settings()
            self.log(f"📂 Settings loaded: {f}")
    
    def log(self, msg):
        self.log_text.insert("end", msg + "\n")
        self.log_text.see("end")
        self.root.update()
        
    def start_processing(self):
        if self.processing:
            return
        
        # Get input files (either from multi-select or single entry)
        if self.input_files:
            input_paths = self.input_files
        else:
            single = self.input_var.get()
            if single and os.path.exists(single):
                input_paths = [single]
            else:
                input_paths = []
        
        output_dir = self.output_var.get()
        count = self.count_var.get()
        
        if not input_paths:
            messagebox.showerror("Error", "Select a valid input video!")
            return
        
        # Validate all files exist
        for p in input_paths:
            if not os.path.exists(p):
                messagebox.showerror("Error", f"File not found: {p}")
                return
        
        os.makedirs(output_dir, exist_ok=True)
        
        self.processing = True
        self.gen_btn.config(state="disabled")
        self.progress["value"] = 0
        self.progress["maximum"] = count * len(input_paths)
        
        settings = self.get_settings_from_ui()
        thread = threading.Thread(target=self.process_batch, args=(input_paths, output_dir, count, settings))
        thread.start()
        
    def process_batch(self, input_paths, output_dir, count, settings):
        """Process multiple videos in batch."""
        total_videos = len(input_paths)
        total_success = 0
        progress_offset = 0
        
        for vid_idx, input_path in enumerate(input_paths, 1):
            self.log(f"\n{'='*50}")
            self.log(f"📹 Video {vid_idx}/{total_videos}: {os.path.basename(input_path)}")
            success = self.process_single(input_path, output_dir, count, settings, progress_offset)
            total_success += success
            progress_offset += count
        
        self.log(f"\n{'='*50}")
        self.log(f"🏁 BATCH COMPLETE! {total_success} variants from {total_videos} videos")
        self.processing = False
        self.gen_btn.config(state="normal")
        self.status_var.set("Ready")
        
        if total_success > 0:
            messagebox.showinfo("Done!", f"Created {total_success} variants from {total_videos} videos!")
    
    def process_single(self, input_path, output_dir, count, settings, progress_offset=0):
        """Process a single video, return success count."""
        base = os.path.splitext(os.path.basename(input_path))[0]
        
        # Truncate base name for folder (Windows path length limit)
        base_short = base[:30] if len(base) > 30 else base
        
        # Create folder structure: output_dir / date / video_name /
        date_folder = datetime.now().strftime("%Y-%m-%d")
        final_output_dir = os.path.join(output_dir, date_folder, base_short)
        os.makedirs(final_output_dir, exist_ok=True)
        
        # Get original video info once
        original_info = get_video_info(input_path)
        self.log(f"🎬 Starting {count} variants...")
        self.log(f"   Original quality: {original_info['bitrate_kbps']}kbps")
        self.log(f"   Output: {final_output_dir}")
        
        success = 0
        for i in range(1, count + 1):
            out = os.path.join(final_output_dir, f"v{i:02d}.mp4")
            if generate_variant(input_path, out, i, settings, self.log, original_info):
                success += 1
            self.progress["value"] = progress_offset + i
            self.status_var.set(f"{progress_offset + i}/{self.progress['maximum']}")
            self.root.update()
            
        self.log(f"✅ {success}/{count} variants created")
        return success

def main():
    root = tk.Tk()
    app = UltimateRepurposeApp(root)
    root.mainloop()

if __name__ == "__main__":
    main()
