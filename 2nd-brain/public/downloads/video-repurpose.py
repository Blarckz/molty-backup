#!/usr/bin/env python3
"""
Video Repurpose Tool - Windows GUI Version
Generates unique video variants for IG reupload

Requirements: ffmpeg must be installed and in PATH
  Windows: choco install ffmpeg  OR  download from ffmpeg.org
"""

import subprocess
import random
import os
import sys
from datetime import datetime, timedelta
import tkinter as tk
from tkinter import filedialog, messagebox, ttk
import threading

# === CONFIG ===
OUTPUT_DIR = r"C:\Users\petar\OneDrive\Documents\Ker\reps"
DEFAULT_COUNT = 10

# Fake device metadata options
DEVICES = [
    "iPhone 15 Pro",
    "iPhone 14 Pro Max", 
    "iPhone 13",
    "Samsung Galaxy S24",
    "Samsung Galaxy S23 Ultra",
    "Google Pixel 8 Pro",
    "OnePlus 12",
]

SOFTWARE = [
    "Instagram",
    "CapCut",
    "InShot", 
    "Adobe Premiere",
    "VN Video Editor",
]

def random_date(days_back=14):
    delta = timedelta(days=random.randint(0, days_back), 
                      hours=random.randint(0, 23),
                      minutes=random.randint(0, 59))
    dt = datetime.now() - delta
    return dt.strftime("%Y-%m-%dT%H:%M:%S")

def generate_variant(input_path, output_path, variant_num, log_func):
    """Generate one unique variant of the video."""
    
    speed = random.uniform(1.02, 1.04)
    crop_top = random.uniform(0.01, 0.03)
    crop_bottom = random.uniform(0.01, 0.03)
    crop_left = random.uniform(0.01, 0.03)
    crop_right = random.uniform(0.01, 0.03)
    brightness = random.uniform(-0.05, 0.08)
    saturation = random.uniform(0.92, 1.12)
    noise_strength = random.randint(5, 12)
    bitrate = random.uniform(3.5, 5.0)
    
    device = random.choice(DEVICES)
    software = random.choice(SOFTWARE)
    creation_date = random_date()
    
    log_func(f"\n🎬 Variant {variant_num}: speed={speed:.3f}x, device={device}")
    
    crop_filter = f"crop=iw*{1-crop_left-crop_right}:ih*{1-crop_top-crop_bottom}:iw*{crop_left}:ih*{crop_top}"
    
    vf_filters = [
        f"setpts=PTS/{speed}",
        crop_filter,
        "scale=1080:1920:force_original_aspect_ratio=decrease",
        "pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
        f"eq=brightness={brightness}:saturation={saturation}",
        f"noise=alls={noise_strength}:allf=t",
    ]
    
    af_filter = f"atempo={speed}"
    vf = ",".join(vf_filters)
    
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", vf,
        "-af", af_filter,
        "-c:v", "libx264",
        "-preset", "medium",
        "-b:v", f"{bitrate}M",
        "-c:a", "aac",
        "-b:a", "128k",
        "-map_metadata", "-1",
        "-metadata", f"creation_time={creation_date}",
        "-metadata", f"encoder={software}",
        "-metadata", f"comment=Filmed on {device}",
        "-movflags", "+faststart",
        output_path
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, 
                                creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0)
        if result.returncode == 0:
            size_mb = os.path.getsize(output_path) / (1024*1024)
            log_func(f"   ✅ Saved: {os.path.basename(output_path)} ({size_mb:.1f}MB)")
            return True
        else:
            log_func(f"   ❌ FFmpeg error")
            return False
    except FileNotFoundError:
        log_func("   ❌ FFmpeg not found! Install it first.")
        return False

class VideoRepurposeApp:
    def __init__(self, root):
        self.root = root
        self.root.title("🎥 Video Repurpose Tool")
        self.root.geometry("600x500")
        self.root.resizable(True, True)
        
        # Variables
        self.input_file = tk.StringVar()
        self.output_dir = tk.StringVar(value=OUTPUT_DIR)
        self.count = tk.IntVar(value=DEFAULT_COUNT)
        self.processing = False
        
        self.create_widgets()
        
    def create_widgets(self):
        # Input file
        frame1 = ttk.LabelFrame(self.root, text="Input Video", padding=10)
        frame1.pack(fill="x", padx=10, pady=5)
        
        ttk.Entry(frame1, textvariable=self.input_file, width=50).pack(side="left", padx=5)
        ttk.Button(frame1, text="Browse...", command=self.browse_input).pack(side="left")
        
        # Output directory
        frame2 = ttk.LabelFrame(self.root, text="Output Directory", padding=10)
        frame2.pack(fill="x", padx=10, pady=5)
        
        ttk.Entry(frame2, textvariable=self.output_dir, width=50).pack(side="left", padx=5)
        ttk.Button(frame2, text="Browse...", command=self.browse_output).pack(side="left")
        
        # Count
        frame3 = ttk.LabelFrame(self.root, text="Number of Variants", padding=10)
        frame3.pack(fill="x", padx=10, pady=5)
        
        ttk.Spinbox(frame3, from_=1, to=50, textvariable=self.count, width=10).pack(side="left", padx=5)
        ttk.Label(frame3, text="(each variant is unique)").pack(side="left")
        
        # Generate button
        self.gen_button = ttk.Button(self.root, text="🚀 Generate Variants", command=self.start_processing)
        self.gen_button.pack(pady=15)
        
        # Progress
        self.progress = ttk.Progressbar(self.root, mode='determinate')
        self.progress.pack(fill="x", padx=10, pady=5)
        
        # Log
        frame4 = ttk.LabelFrame(self.root, text="Log", padding=10)
        frame4.pack(fill="both", expand=True, padx=10, pady=5)
        
        self.log_text = tk.Text(frame4, height=10, state="disabled", bg="#1e1e1e", fg="#00ff00", font=("Consolas", 9))
        self.log_text.pack(fill="both", expand=True)
        
    def browse_input(self):
        file = filedialog.askopenfilename(
            title="Select Video",
            filetypes=[("Video files", "*.mp4 *.mov *.avi *.mkv"), ("All files", "*.*")]
        )
        if file:
            self.input_file.set(file)
            
    def browse_output(self):
        folder = filedialog.askdirectory(title="Select Output Folder")
        if folder:
            self.output_dir.set(folder)
            
    def log(self, msg):
        self.log_text.config(state="normal")
        self.log_text.insert("end", msg + "\n")
        self.log_text.see("end")
        self.log_text.config(state="disabled")
        self.root.update()
        
    def start_processing(self):
        if self.processing:
            return
            
        input_path = self.input_file.get()
        output_dir = self.output_dir.get()
        count = self.count.get()
        
        if not input_path or not os.path.exists(input_path):
            messagebox.showerror("Error", "Please select a valid input video!")
            return
            
        if not output_dir:
            messagebox.showerror("Error", "Please select an output directory!")
            return
            
        os.makedirs(output_dir, exist_ok=True)
        
        self.processing = True
        self.gen_button.config(state="disabled")
        self.progress["value"] = 0
        self.progress["maximum"] = count
        
        thread = threading.Thread(target=self.process_videos, args=(input_path, output_dir, count))
        thread.start()
        
    def process_videos(self, input_path, output_dir, count):
        base_name = os.path.splitext(os.path.basename(input_path))[0]
        
        self.log(f"🎥 Starting: {count} variants")
        self.log(f"   Output: {output_dir}")
        
        success = 0
        for i in range(1, count + 1):
            output_path = os.path.join(output_dir, f"{base_name}_v{i}.mp4")
            if generate_variant(input_path, output_path, i, self.log):
                success += 1
            self.progress["value"] = i
            self.root.update()
            
        self.log(f"\n🏁 Done! {success}/{count} variants created")
        self.processing = False
        self.gen_button.config(state="normal")
        
        if success == count:
            messagebox.showinfo("Done!", f"Created {success} variants in:\n{output_dir}")

def main():
    root = tk.Tk()
    app = VideoRepurposeApp(root)
    root.mainloop()

if __name__ == "__main__":
    main()
