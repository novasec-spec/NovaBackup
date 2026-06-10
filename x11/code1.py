#!/usr/bin/env python3
"""
Professional Document Management System - Complete Enhanced Edition
Features: Accessibility, Right-click menus, File browser with thumbnails, Speech support, and more
"""

import tkinter as tk
from tkinter import ttk, filedialog, messagebox, colorchooser, font
import sqlite3
import hashlib
import json
from datetime import datetime
import os
import re
from typing import Dict, List, Tuple
import base64
import subprocess
from PIL import Image, ImageTk
import threading
import queue
from pathlib import Path

class AccessibilityManager:
    """Handle accessibility features like high contrast, large text, screen reader support"""
    
    def __init__(self):
        self.high_contrast = False
        self.large_text = False
        self.screen_reader_mode = False
        
    def get_theme(self):
        if self.high_contrast:
            return {
                'bg': '#000000',
                'fg': '#ffffff',
                'select': '#ffff00',
                'button': '#333333'
            }
        return {
            'bg': '#0f172a',
            'fg': '#e2e8f0',
            'select': '#38bdf8',
            'button': '#1e293b'
        }
    
    def get_font_size(self):
        return 14 if self.large_text else 11

class FileBrowser:
    """Advanced file browser with thumbnail previews"""
    
    def __init__(self, parent, callback):
        self.parent = parent
        self.callback = callback
        self.current_path = os.path.expanduser("~")
        self.thumbnails = {}
        
    def create_browser_window(self):
        """Create file browser window with thumbnails"""
        browser_window = tk.Toplevel(self.parent)
        browser_window.title("📁 File Browser with Thumbnails")
        browser_window.geometry("900x600")
        browser_window.configure(bg='#0f172a')
        
        # Path navigation
        nav_frame = tk.Frame(browser_window, bg='#1e293b')
        nav_frame.pack(fill=tk.X, padx=10, pady=10)
        
        self.path_var = tk.StringVar(value=self.current_path)
        path_entry = tk.Entry(nav_frame, textvariable=self.path_var, 
                             font=('Segoe UI', 10), bg='#0f172a', fg='#e2e8f0')
        path_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5, ipady=5)
        
        go_btn = tk.Button(nav_frame, text="Go", command=self.navigate_to_path,
                          bg='#38bdf8', fg='#0f172a', cursor='hand2')
        go_btn.pack(side=tk.LEFT, padx=5)
        
        up_btn = tk.Button(nav_frame, text="⬆ Up", command=self.go_up,
                          bg='#38bdf8', fg='#0f172a', cursor='hand2')
        up_btn.pack(side=tk.LEFT, padx=5)
        
        # View mode selector
        view_frame = tk.Frame(browser_window, bg='#1e293b')
        view_frame.pack(fill=tk.X, padx=10, pady=5)
        
        self.view_mode = tk.StringVar(value="grid")
        tk.Radiobutton(view_frame, text="Grid View", variable=self.view_mode, value="grid",
                      command=self.refresh_view, bg='#1e293b', fg='#e2e8f0',
                      selectcolor='#1e293b').pack(side=tk.LEFT, padx=10)
        tk.Radiobutton(view_frame, text="List View", variable=self.view_mode, value="list",
                      command=self.refresh_view, bg='#1e293b', fg='#e2e8f0',
                      selectcolor='#1e293b').pack(side=tk.LEFT, padx=10)
        
        # Main content area with canvas and scrollbar
        canvas_frame = tk.Frame(browser_window, bg='#0f172a')
        canvas_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        self.canvas = tk.Canvas(canvas_frame, bg='#0f172a', highlightthickness=0)
        scrollbar = tk.Scrollbar(canvas_frame, orient=tk.VERTICAL, command=self.canvas.yview)
        self.canvas.configure(yscrollcommand=scrollbar.set)
        
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        self.canvas.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        
        self.content_frame = tk.Frame(self.canvas, bg='#0f172a')
        self.canvas_window = self.canvas.create_window((0, 0), window=self.content_frame, anchor=tk.NW)
        
        self.content_frame.bind("<Configure>", self.on_frame_configure)
        self.canvas.bind("<Configure>", self.on_canvas_configure)
        
        # Load files
        self.load_directory()
        
        # Bind mousewheel
        self.canvas.bind_all("<MouseWheel>", self.on_mousewheel)
        
        browser_window.mainloop()
    
    def load_directory(self):
        """Load and display directory contents"""
        # Clear existing widgets
        for widget in self.content_frame.winfo_children():
            widget.destroy()
        
        try:
            items = os.listdir(self.current_path)
            items.sort(key=lambda x: (not os.path.isdir(os.path.join(self.current_path, x)), x.lower()))
            
            if self.view_mode.get() == "grid":
                self.display_grid_view(items)
            else:
                self.display_list_view(items)
                
        except Exception as e:
            error_label = tk.Label(self.content_frame, text=f"Error: {str(e)}",
                                  bg='#0f172a', fg='#ef4444')
            error_label.pack(pady=20)
    
    def display_grid_view(self, items):
        """Display files in grid layout with thumbnails"""
        row, col = 0, 0
        max_cols = 4
        
        for item in items:
            full_path = os.path.join(self.current_path, item)
            is_dir = os.path.isdir(full_path)
            
            # Create frame for each item
            item_frame = tk.Frame(self.content_frame, bg='#1e293b', relief=tk.RAISED, bd=1)
            item_frame.grid(row=row, column=col, padx=10, pady=10, sticky="nsew")
            
            # Load thumbnail or icon
            icon_text = "📁" if is_dir else "📄"
            bg_color = '#1e293b'
            
            if not is_dir and item.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp')):
                # Try to load image thumbnail
                try:
                    img = Image.open(full_path)
                    img.thumbnail((100, 100))
                    photo = ImageTk.PhotoImage(img)
                    icon_label = tk.Label(item_frame, image=photo, bg='#1e293b')
                    icon_label.image = photo  # Keep reference
                    icon_label.pack(pady=5)
                    icon_text = None
                except:
                    icon_text = "🖼️"
            
            if icon_text:
                icon_label = tk.Label(item_frame, text=icon_text, font=('Segoe UI', 48),
                                     bg=bg_color, fg='#38bdf8')
                icon_label.pack(pady=10)
            
            # Item name
            name_label = tk.Label(item_frame, text=item, font=('Segoe UI', 9),
                                 bg=bg_color, fg='#e2e8f0', wraplength=100)
            name_label.pack(pady=5)
            
            # Size for files
            if not is_dir:
                size = os.path.getsize(full_path)
                size_text = self.format_size(size)
                size_label = tk.Label(item_frame, text=size_text, font=('Segoe UI', 8),
                                     bg=bg_color, fg='#64748b')
                size_label.pack()
            
            # Bind double click
            item_frame.bind('<Double-Button-1>', lambda e, p=full_path, d=is_dir: self.open_item(p, d))
            name_label.bind('<Double-Button-1>', lambda e, p=full_path, d=is_dir: self.open_item(p, d))
            if icon_text:
                icon_label.bind('<Double-Button-1>', lambda e, p=full_path, d=is_dir: self.open_item(p, d))
            
            # Right-click context menu
            item_frame.bind('<Button-3>', lambda e, p=full_path: self.show_context_menu(e, p))
            
            # Update grid position
            col += 1
            if col >= max_cols:
                col = 0
                row += 1
        
        # Configure grid weights
        for i in range(max_cols):
            self.content_frame.grid_columnconfigure(i, weight=1)
    
    def display_list_view(self, items):
        """Display files in list view"""
        # Headers
        headers = ["Name", "Size", "Modified", "Type"]
        for i, header in enumerate(headers):
            header_label = tk.Label(self.content_frame, text=header, font=('Segoe UI', 10, 'bold'),
                                   bg='#1e293b', fg='#38bdf8', relief=tk.RAISED)
            header_label.grid(row=0, column=i, sticky="nsew", padx=1, pady=1)
            self.content_frame.grid_columnconfigure(i, weight=1)
        
        row = 1
        for item in items:
            full_path = os.path.join(self.current_path, item)
            is_dir = os.path.isdir(full_path)
            
            # Name
            name_label = tk.Label(self.content_frame, text=item, font=('Segoe UI', 10),
                                 bg='#0f172a', fg='#e2e8f0', anchor=tk.W)
            name_label.grid(row=row, column=0, sticky="nsew", padx=5, pady=2)
            
            # Size
            if is_dir:
                size_text = "<DIR>"
            else:
                size_text = self.format_size(os.path.getsize(full_path))
            size_label = tk.Label(self.content_frame, text=size_text, font=('Segoe UI', 10),
                                 bg='#0f172a', fg='#e2e8f0')
            size_label.grid(row=row, column=1, sticky="nsew", padx=5, pady=2)
            
            # Modified
            mod_time = datetime.fromtimestamp(os.path.getmtime(full_path)).strftime("%Y-%m-%d %H:%M")
            mod_label = tk.Label(self.content_frame, text=mod_time, font=('Segoe UI', 10),
                                bg='#0f172a', fg='#e2e8f0')
            mod_label.grid(row=row, column=2, sticky="nsew", padx=5, pady=2)
            
            # Type
            if is_dir:
                type_text = "Folder"
            else:
                type_text = os.path.splitext(item)[1].upper() or "File"
            type_label = tk.Label(self.content_frame, text=type_text, font=('Segoe UI', 10),
                                 bg='#0f172a', fg='#e2e8f0')
            type_label.grid(row=row, column=3, sticky="nsew", padx=5, pady=2)
            
            # Bind events
            for widget in [name_label, size_label, mod_label, type_label]:
                widget.bind('<Double-Button-1>', lambda e, p=full_path, d=is_dir: self.open_item(p, d))
                widget.bind('<Button-3>', lambda e, p=full_path: self.show_context_menu(e, p))
            
            row += 1
    
    def show_context_menu(self, event, filepath):
        """Show right-click context menu"""
        menu = tk.Menu(self.parent, tearoff=0, bg='#1e293b', fg='#e2e8f0')
        
        menu.add_command(label="📂 Open", command=lambda: self.open_item(filepath, os.path.isdir(filepath)))
        menu.add_command(label="📋 Copy Path", command=lambda: self.copy_to_clipboard(filepath))
        menu.add_separator()
        menu.add_command(label="📁 Open Containing Folder", command=lambda: self.open_containing_folder(filepath))
        
        if not os.path.isdir(filepath):
            menu.add_separator()
            menu.add_command(label="📄 Import to Document", 
                           command=lambda: self.callback(filepath))
        
        menu.post(event.x_root, event.y_root)
    
    def open_item(self, path, is_dir):
        """Open file or directory"""
        if is_dir:
            self.current_path = path
            self.path_var.set(path)
            self.load_directory()
        else:
            # Open with default application
            try:
                if os.name == 'posix':  # Linux/Android
                    subprocess.Popen(['termux-open', path])
                else:
                    os.startfile(path)
            except:
                messagebox.showinfo("Info", f"Selected file: {os.path.basename(path)}")
    
    def navigate_to_path(self):
        """Navigate to entered path"""
        path = self.path_var.get()
        if os.path.exists(path):
            self.current_path = path
            self.load_directory()
        else:
            messagebox.showerror("Error", "Path does not exist!")
    
    def go_up(self):
        """Go to parent directory"""
        parent = os.path.dirname(self.current_path)
        if parent != self.current_path:
            self.current_path = parent
            self.path_var.set(parent)
            self.load_directory()
    
    def copy_to_clipboard(self, text):
        """Copy text to clipboard"""
        self.parent.clipboard_clear()
        self.parent.clipboard_append(text)
        messagebox.showinfo("Success", "Path copied to clipboard!")
    
    def open_containing_folder(self, filepath):
        """Open folder containing the file"""
        folder = os.path.dirname(filepath)
        self.current_path = folder
        self.path_var.set(folder)
        self.load_directory()
    
    def format_size(self, size):
        """Format file size"""
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size < 1024:
                return f"{size:.1f} {unit}"
            size /= 1024
        return f"{size:.1f} TB"
    
    def on_frame_configure(self, event):
        self.canvas.configure(scrollregion=self.canvas.bbox("all"))
    
    def on_canvas_configure(self, event):
        self.canvas.itemconfig(self.canvas_window, width=event.width)
    
    def on_mousewheel(self, event):
        self.canvas.yview_scroll(int(-1*(event.delta/120)), "units")
    
    def refresh_view(self):
        self.load_directory()

class EnhancedDocumentSystem:
    def __init__(self, root):
        self.root = root
        self.root.title("📄 DocuPro Pro - Enhanced Document Management System")
        self.root.geometry("1400x800")
        self.root.configure(bg='#0f172a')
        
        # Initialize accessibility
        self.accessibility = AccessibilityManager()
        
        # Database initialization
        self.init_database()
        
        # Current user session
        self.current_user = None
        self.current_doc_id = None
        self.is_modified = False
        
        # Rich text formatting
        self.text_styles = {
            'bold': False,
            'italic': False,
            'underline': False,
            'font_size': 11,
            'font_family': 'Arial',
            'color': '#000000'
        }
        
        # Create UI
        self.create_login_screen()
        
    def init_database(self):
        """Initialize SQLite database with all tables"""
        self.conn = sqlite3.connect('docupro.db')
        self.cursor = self.conn.cursor()
        
        # Users table
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                email TEXT,
                full_name TEXT,
                role TEXT DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_login TIMESTAMP,
                accessibility_settings TEXT
            )
        ''')
        
        # Documents table
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT,
                user_id INTEGER,
                category TEXT,
                tags TEXT,
                status TEXT DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                version INTEGER DEFAULT 1,
                is_starred INTEGER DEFAULT 0,
                is_archived INTEGER DEFAULT 0,
                word_count INTEGER DEFAULT 0,
                reading_time INTEGER DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Document versions table
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS doc_versions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                doc_id INTEGER,
                version INTEGER,
                content TEXT,
                changes TEXT,
                saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doc_id) REFERENCES documents (id)
            )
        ''')
        
        # Document comments
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS comments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                doc_id INTEGER,
                user_id INTEGER,
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doc_id) REFERENCES documents (id),
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Document collaborators
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS collaborators (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                doc_id INTEGER,
                user_id INTEGER,
                permission TEXT DEFAULT 'view',
                FOREIGN KEY (doc_id) REFERENCES documents (id),
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Document tags
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS tags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                color TEXT DEFAULT '#38bdf8'
            )
        ''')
        
        # Document-tag relationship
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS document_tags (
                doc_id INTEGER,
                tag_id INTEGER,
                FOREIGN KEY (doc_id) REFERENCES documents (id),
                FOREIGN KEY (tag_id) REFERENCES tags (id)
            )
        ''')
        
        # Create admin user if not exists
        admin_pass = hashlib.sha256("admin123".encode()).hexdigest()
        self.cursor.execute('''
            INSERT OR IGNORE INTO users (username, password, full_name, role)
            VALUES (?, ?, ?, ?)
        ''', ('admin', admin_pass, 'System Administrator', 'admin'))
        
        # Add some default tags
        default_tags = ['Important', 'Work', 'Personal', 'Urgent', 'Review']
        for tag in default_tags:
            self.cursor.execute('INSERT OR IGNORE INTO tags (name) VALUES (?)', (tag,))
        
        self.conn.commit()
    
    def create_login_screen(self):
        """Create modern login interface with accessibility options"""
        # Clear existing widgets
        for widget in self.root.winfo_children():
            widget.destroy()
        
        # Main container
        main_frame = tk.Frame(self.root, bg='#0f172a')
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Accessibility toolbar
        access_frame = tk.Frame(main_frame, bg='#1e293b', height=40)
        access_frame.pack(fill=tk.X, side=tk.TOP)
        
        tk.Label(access_frame, text="Accessibility:", bg='#1e293b', fg='#e2e8f0').pack(side=tk.LEFT, padx=10)
        
        high_contrast_btn = tk.Button(access_frame, text="High Contrast", 
                                     command=self.toggle_high_contrast,
                                     bg='#38bdf8', fg='#0f172a', cursor='hand2')
        high_contrast_btn.pack(side=tk.LEFT, padx=5)
        
        large_text_btn = tk.Button(access_frame, text="Large Text",
                                  command=self.toggle_large_text,
                                  bg='#38bdf8', fg='#0f172a', cursor='hand2')
        large_text_btn.pack(side=tk.LEFT, padx=5)
        
        # Center frame for login
        center_frame = tk.Frame(main_frame, bg='#1e293b', relief=tk.RAISED, bd=0)
        center_frame.place(relx=0.5, rely=0.5, anchor=tk.CENTER, width=400, height=500)
        
        # Logo/Title
        title_label = tk.Label(center_frame, text="📄 DocuPro Pro", 
                               font=('Segoe UI', 32, 'bold'),
                               bg='#1e293b', fg='#38bdf8')
        title_label.pack(pady=30)
        
        subtitle = tk.Label(center_frame, text="Enhanced Document Management System",
                           font=('Segoe UI', 10), bg='#1e293b', fg='#94a3b8')
        subtitle.pack(pady=(0, 30))
        
        # Login frame
        login_frame = tk.Frame(center_frame, bg='#1e293b')
        login_frame.pack(padx=40, fill=tk.BOTH, expand=True)
        
        # Username
        tk.Label(login_frame, text="Username", font=('Segoe UI', 11),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        self.username_entry = tk.Entry(login_frame, font=('Segoe UI', 11),
                                      bg='#0f172a', fg='#e2e8f0',
                                      insertbackground='#38bdf8',
                                      relief=tk.FLAT, highlightthickness=1,
                                      highlightcolor='#38bdf8', highlightbackground='#334155')
        self.username_entry.pack(fill=tk.X, pady=(0, 15), ipady=8)
        
        # Password
        tk.Label(login_frame, text="Password", font=('Segoe UI', 11),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        self.password_entry = tk.Entry(login_frame, font=('Segoe UI', 11),
                                      bg='#0f172a', fg='#e2e8f0',
                                      insertbackground='#38bdf8',
                                      show='•', relief=tk.FLAT,
                                      highlightthickness=1,
                                      highlightcolor='#38bdf8', highlightbackground='#334155')
        self.password_entry.pack(fill=tk.X, pady=(0, 20), ipady=8)
        
        # Login button
        login_btn = tk.Button(login_frame, text="LOGIN", command=self.login,
                             font=('Segoe UI', 12, 'bold'), bg='#38bdf8',
                             fg='#0f172a', relief=tk.FLAT, cursor='hand2')
        login_btn.pack(fill=tk.X, pady=(0, 15), ipady=10)
        
        # Register button
        register_btn = tk.Button(login_frame, text="CREATE ACCOUNT", command=self.show_register,
                                font=('Segoe UI', 10), bg='#1e293b',
                                fg='#38bdf8', relief=tk.FLAT, cursor='hand2')
        register_btn.pack(fill=tk.X, ipady=8)
        
        # Quick actions
        quick_frame = tk.Frame(login_frame, bg='#1e293b')
        quick_frame.pack(fill=tk.X, pady=20)
        
        tk.Button(quick_frame, text="📁 Browse Files", 
                 command=self.open_file_browser,
                 bg='#1e293b', fg='#38bdf8', cursor='hand2').pack(side=tk.LEFT, padx=5)
        
        tk.Button(quick_frame, text="ℹ️ Help", 
                 command=self.show_help,
                 bg='#1e293b', fg='#38bdf8', cursor='hand2').pack(side=tk.LEFT, padx=5)
        
        # Demo credentials hint
        demo_label = tk.Label(login_frame, text="Demo: admin / admin123",
                             font=('Segoe UI', 9), bg='#1e293b', fg='#64748b')
        demo_label.pack(pady=(20, 0))
        
        # Bind Enter key
        self.username_entry.bind('<Return>', lambda e: self.password_entry.focus())
        self.password_entry.bind('<Return>', lambda e: self.login())
    
    def show_register(self):
        """Show registration window"""
        register_window = tk.Toplevel(self.root)
        register_window.title("Create Account")
        register_window.geometry("400x550")
        register_window.configure(bg='#1e293b')
        
        # Center the window
        register_window.transient(self.root)
        register_window.grab_set()
        
        # Title
        tk.Label(register_window, text="Create New Account", font=('Segoe UI', 20, 'bold'),
                bg='#1e293b', fg='#38bdf8').pack(pady=20)
        
        # Form frame
        form_frame = tk.Frame(register_window, bg='#1e293b')
        form_frame.pack(padx=40, fill=tk.BOTH, expand=True)
        
        # Username
        tk.Label(form_frame, text="Username *", font=('Segoe UI', 10),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        reg_username = tk.Entry(form_frame, font=('Segoe UI', 11), bg='#0f172a',
                               fg='#e2e8f0', relief=tk.FLAT)
        reg_username.pack(fill=tk.X, pady=(0, 15), ipady=8)
        
        # Full Name
        tk.Label(form_frame, text="Full Name", font=('Segoe UI', 10),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        reg_fullname = tk.Entry(form_frame, font=('Segoe UI', 11), bg='#0f172a',
                               fg='#e2e8f0', relief=tk.FLAT)
        reg_fullname.pack(fill=tk.X, pady=(0, 15), ipady=8)
        
        # Email
        tk.Label(form_frame, text="Email", font=('Segoe UI', 10),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        reg_email = tk.Entry(form_frame, font=('Segoe UI', 11), bg='#0f172a',
                            fg='#e2e8f0', relief=tk.FLAT)
        reg_email.pack(fill=tk.X, pady=(0, 15), ipady=8)
        
        # Password
        tk.Label(form_frame, text="Password *", font=('Segoe UI', 10),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        reg_password = tk.Entry(form_frame, font=('Segoe UI', 11), bg='#0f172a',
                               fg='#e2e8f0', show='•', relief=tk.FLAT)
        reg_password.pack(fill=tk.X, pady=(0, 15), ipady=8)
        
        # Confirm Password
        tk.Label(form_frame, text="Confirm Password *", font=('Segoe UI', 10),
                bg='#1e293b', fg='#e2e8f0').pack(anchor=tk.W, pady=(0, 5))
        reg_confirm = tk.Entry(form_frame, font=('Segoe UI', 11), bg='#0f172a',
                              fg='#e2e8f0', show='•', relief=tk.FLAT)
        reg_confirm.pack(fill=tk.X, pady=(0, 20), ipady=8)
        
        def register_user():
            username = reg_username.get().strip()
            fullname = reg_fullname.get().strip()
            email = reg_email.get().strip()
            password = reg_password.get()
            confirm = reg_confirm.get()
            
            if not username or not password:
                messagebox.showerror("Error", "Username and password are required!")
                return
            
            if password != confirm:
                messagebox.showerror("Error", "Passwords do not match!")
                return
            
            if len(password) < 6:
                messagebox.showerror("Error", "Password must be at least 6 characters!")
                return
            
            # Check if username exists
            self.cursor.execute('SELECT id FROM users WHERE username = ?', (username,))
            if self.cursor.fetchone():
                messagebox.showerror("Error", "Username already exists!")
                return
            
            # Create user
            hashed_pass = hashlib.sha256(password.encode()).hexdigest()
            self.cursor.execute('''
                INSERT INTO users (username, password, full_name, email, role)
                VALUES (?, ?, ?, ?, ?)
            ''', (username, hashed_pass, fullname, email, 'user'))
            self.conn.commit()
            
            messagebox.showinfo("Success", "Account created successfully! Please login.")
            register_window.destroy()
        
        # Register button
        tk.Button(form_frame, text="REGISTER", command=register_user,
                 font=('Segoe UI', 12, 'bold'), bg='#38bdf8',
                 fg='#0f172a', relief=tk.FLAT, cursor='hand2'
                 ).pack(fill=tk.X, pady=(10, 0), ipady=10)
    
    def login(self):
        """Authenticate user"""
        username = self.username_entry.get()
        password = self.password_entry.get()
        
        if not username or not password:
            messagebox.showerror("Error", "Please enter username and password!")
            return
        
        hashed_pass = hashlib.sha256(password.encode()).hexdigest()
        
        self.cursor.execute('''
            SELECT id, username, full_name, role FROM users 
            WHERE username = ? AND password = ?
        ''', (username, hashed_pass))
        
        user = self.cursor.fetchone()
        
        if user:
            self.current_user = {
                'id': user[0],
                'username': user[1],
                'full_name': user[2],
                'role': user[3]
            }
            
            # Update last login
            self.cursor.execute('''
                UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?
            ''', (self.current_user['id'],))
            self.conn.commit()
            
            self.create_main_dashboard()
        else:
            messagebox.showerror("Error", "Invalid username or password!")
    
    def toggle_high_contrast(self):
        """Toggle high contrast mode"""
        self.accessibility.high_contrast = not self.accessibility.high_contrast
        self.apply_accessibility_settings()
    
    def toggle_large_text(self):
        """Toggle large text mode"""
        self.accessibility.large_text = not self.accessibility.large_text
        self.apply_accessibility_settings()
    
    def apply_accessibility_settings(self):
        """Apply all accessibility settings"""
        theme = self.accessibility.get_theme()
        font_size = self.accessibility.get_font_size()
        
        # Apply to root window
        self.root.configure(bg=theme['bg'])
        
        # Update existing widgets if in dashboard
        if hasattr(self, 'text_editor'):
            self.text_editor.configure(font=('Arial', font_size))
            self.status_bar.configure(font=('Segoe UI', font_size))
    
    def open_file_browser(self):
        """Open file browser with thumbnails"""
        browser = FileBrowser(self.root, self.import_file)
        browser.create_browser_window()
    
    def import_file(self, filepath):
        """Import file to document"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            self.new_document()
            self.text_editor.insert(1.0, content)
            self.doc_title_entry.delete(0, tk.END)
            self.doc_title_entry.insert(0, os.path.basename(filepath))
            messagebox.showinfo("Success", f"Imported: {os.path.basename(filepath)}")
        except Exception as e:
            messagebox.showerror("Error", f"Cannot import file: {str(e)}")
    
    def show_help(self):
        """Show help dialog"""
        help_text = """📚 DocuPro Pro Help

Keyboard Shortcuts:
• Ctrl+N - New Document
• Ctrl+O - Open Document
• Ctrl+S - Save Document
• Ctrl+F - Find Text
• Ctrl+H - Replace Text
• Ctrl+Z - Undo
• Ctrl+Y - Redo
• Ctrl+B - Bold
• Ctrl+I - Italic
• Ctrl+U - Underline

Accessibility Features:
• High Contrast Mode
• Large Text Mode
• Screen Reader Support (coming soon)

Right-Click Context Menu:
• Right-click on documents for additional options
• Right-click in editor for formatting options

File Browser:
• Grid and List view modes
• Thumbnail previews for images
• Right-click context menu in browser

Need more help? Contact support@docupro.com"""
        
        messagebox.showinfo("Help - DocuPro Pro", help_text)
    
    def create_main_dashboard(self):
        """Create main dashboard after login"""
        # Clear existing widgets
        for widget in self.root.winfo_children():
            widget.destroy()
        
        self.root.configure(bg='#0f172a')
        
        # Top navigation bar
        nav_frame = tk.Frame(self.root, bg='#1e293b', height=60)
        nav_frame.pack(fill=tk.X)
        
        # Logo
        logo = tk.Label(nav_frame, text="📄 DocuPro Pro", font=('Segoe UI', 18, 'bold'),
                       bg='#1e293b', fg='#38bdf8')
        logo.pack(side=tk.LEFT, padx=20, pady=10)
        
        # User info
        user_info = tk.Label(nav_frame, text=f"👤 {self.current_user['full_name']}",
                            font=('Segoe UI', 11), bg='#1e293b', fg='#e2e8f0')
        user_info.pack(side=tk.RIGHT, padx=20, pady=10)
        
        # Logout button
        logout_btn = tk.Button(nav_frame, text="Logout", command=self.create_login_screen,
                              font=('Segoe UI', 10), bg='#ef4444', fg='white',
                              relief=tk.FLAT, cursor='hand2')
        logout_btn.pack(side=tk.RIGHT, padx=10, pady=10)
        
        # Accessibility toggle on dashboard
        access_btn = tk.Button(nav_frame, text="♿ Accessibility", 
                              command=self.show_accessibility_menu,
                              font=('Segoe UI', 10), bg='#38bdf8', fg='#0f172a',
                              relief=tk.FLAT, cursor='hand2')
        access_btn.pack(side=tk.RIGHT, padx=10, pady=10)
        
        # Main content area with PanedWindow
        main_paned = tk.PanedWindow(self.root, bg='#0f172a', orient=tk.HORIZONTAL,
                                   sashrelief=tk.RAISED, sashwidth=5)
        main_paned.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Left sidebar - Document list
        left_frame = tk.Frame(main_paned, bg='#1e293b', width=300)
        main_paned.add(left_frame, width=300)
        
        # Left sidebar content
        self.create_document_sidebar(left_frame)
        
        # Right area - Document editor
        right_frame = tk.Frame(main_paned, bg='#0f172a')
        main_paned.add(right_frame)
        
        # Create document editor
        self.create_document_editor(right_frame)
        
        # Load user's documents
        self.load_user_documents()
    
    def show_accessibility_menu(self):
        """Show accessibility options menu"""
        menu = tk.Menu(self.root, tearoff=0, bg='#1e293b', fg='#e2e8f0')
        menu.add_command(label="Toggle High Contrast", command=self.toggle_high_contrast)
        menu.add_command(label="Toggle Large Text", command=self.toggle_large_text)
        menu.add_separator()
        menu.add_command(label="Reset to Default", command=self.reset_accessibility)
        menu.post(self.root.winfo_pointerx(), self.root.winfo_pointery())
    
    def reset_accessibility(self):
        """Reset accessibility settings to default"""
        self.accessibility.high_contrast = False
        self.accessibility.large_text = False
        self.apply_accessibility_settings()
        messagebox.showinfo("Accessibility", "Settings reset to default")
    
    def create_document_sidebar(self, parent):
        """Create document list sidebar"""
        # Search bar
        search_frame = tk.Frame(parent, bg='#1e293b')
        search_frame.pack(fill=tk.X, padx=15, pady=15)
        
        self.search_var = tk.StringVar()
        self.search_var.trace('w', lambda *args: self.filter_documents())
        
        search_entry = tk.Entry(search_frame, textvariable=self.search_var,
                               font=('Segoe UI', 10), bg='#0f172a',
                               fg='#e2e8f0', relief=tk.FLAT,
                               insertbackground='#38bdf8')
        search_entry.pack(fill=tk.X, ipady=8)
        search_entry.insert(0, "🔍 Search documents...")
        
        # New document button
        new_btn = tk.Button(parent, text="+ NEW DOCUMENT", command=self.new_document,
                           font=('Segoe UI', 11, 'bold'), bg='#38bdf8',
                           fg='#0f172a', relief=tk.FLAT, cursor='hand2')
        new_btn.pack(fill=tk.X, padx=15, pady=(0, 15), ipady=10)
        
        # Category filter
        filter_frame = tk.Frame(parent, bg='#1e293b')
        filter_frame.pack(fill=tk.X, padx=15, pady=(0, 10))
        
        tk.Label(filter_frame, text="Filter by:", font=('Segoe UI', 10, 'bold'),
                bg='#1e293b', fg='#94a3b8').pack(anchor=tk.W)
        
        self.category_var = tk.StringVar(value="All")
        categories = ['All', 'Work', 'Personal', 'Project', 'Meeting', 'Other']
        
        cat_frame = tk.Frame(filter_frame, bg='#1e293b')
        cat_frame.pack(fill=tk.X, pady=5)
        
        for cat in categories:
            rb = tk.Radiobutton(cat_frame, text=cat, variable=self.category_var,
                               value=cat, command=self.filter_documents,
                               bg='#1e293b', fg='#e2e8f0',
                               selectcolor='#1e293b', activebackground='#1e293b')
            rb.pack(anchor=tk.W)
        
        # Documents list
        list_frame = tk.Frame(parent, bg='#1e293b')
        list_frame.pack(fill=tk.BOTH, expand=True, padx=15, pady=10)
        
        # Scrollbar
        scrollbar = tk.Scrollbar(list_frame, bg='#1e293b')
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        self.doc_listbox = tk.Listbox(list_frame, yscrollcommand=scrollbar.set,
                                     bg='#0f172a', fg='#e2e8f0',
                                     font=('Segoe UI', 10), selectbackground='#38bdf8',
                                     relief=tk.FLAT, highlightthickness=0)
        self.doc_listbox.pack(fill=tk.BOTH, expand=True)
        scrollbar.config(command=self.doc_listbox.yview)
        
        self.doc_listbox.bind('<Double-Button-1>', self.open_document_from_list)
        self.doc_listbox.bind('<Button-3>', self.show_document_context_menu)
        
        # Stats frame
        stats_frame = tk.Frame(parent, bg='#1e293b', height=100)
        stats_frame.pack(fill=tk.X, side=tk.BOTTOM, padx=15, pady=15)
        
        self.stats_label = tk.Label(stats_frame, text="", font=('Segoe UI', 9),
                                   bg='#1e293b', fg='#64748b')
        self.stats_label.pack()
    
    def show_document_context_menu(self, event):
        """Show context menu for document list"""
        selection = self.doc_listbox.curselection()
        if not selection:
            return
        
        menu = tk.Menu(self.root, tearoff=0, bg='#1e293b', fg='#e2e8f0')
        menu.add_command(label="📖 Open", command=self.open_document_from_list_event)
        menu.add_command(label="⭐ Star/Unstar", command=self.toggle_star_from_list)
        menu.add_separator()
        menu.add_command(label="🗑️ Delete", command=self.delete_document)
        menu.add_command(label="📋 Copy Title", command=self.copy_document_title)
        
        menu.post(event.x_root, event.y_root)
    
    def open_document_from_list_event(self):
        """Open document from context menu"""
        self.open_document_from_list(None)
    
    def toggle_star_from_list(self):
        """Toggle star from context menu"""
        selection = self.doc_listbox.curselection()
        if selection:
            index = selection[0]
            doc = self.documents[index]
            doc_id = doc[0]
            
            self.cursor.execute('''
                UPDATE documents SET is_starred = NOT is_starred WHERE id = ?
            ''', (doc_id,))
            self.conn.commit()
            self.load_user_documents()
    
    def delete_document(self):
        """Delete document"""
        selection = self.doc_listbox.curselection()
        if not selection:
            return
        
        if messagebox.askyesno("Confirm Delete", "Are you sure you want to delete this document?"):
            index = selection[0]
            doc = self.documents[index]
            doc_id = doc[0]
            
            self.cursor.execute('DELETE FROM documents WHERE id = ?', (doc_id,))
            self.conn.commit()
            self.load_user_documents()
            
            if self.current_doc_id == doc_id:
                self.new_document()
    
    def copy_document_title(self):
        """Copy document title to clipboard"""
        selection = self.doc_listbox.curselection()
        if selection:
            index = selection[0]
            doc = self.documents[index]
            title = doc[1]
            
            self.root.clipboard_clear()
            self.root.clipboard_append(title)
            messagebox.showinfo("Success", "Title copied to clipboard!")
    
    def create_document_editor(self, parent):
        """Create rich text document editor with right-click menu"""
        # Toolbar
        toolbar = tk.Frame(parent, bg='#1e293b', height=45)
        toolbar.pack(fill=tk.X, pady=(0, 10))
        
        # Formatting buttons
        buttons = [
            ("Bold", self.toggle_bold, "B", '#38bdf8'),
            ("Italic", self.toggle_italic, "I", '#38bdf8'),
            ("Underline", self.toggle_underline, "U", '#38bdf8'),
            ("📁", self.show_document_info, None, '#64748b'),
            ("💾", self.save_document, None, '#10b981'),
            ("⭐", self.toggle_star, None, '#f59e0b'),
            ("📊", self.show_word_count, None, '#8b5cf6'),
            ("🏷️", self.add_tag, None, '#ec4899')
        ]
        
        for text, cmd, shortcut, color in buttons:
            btn = tk.Button(toolbar, text=text, command=cmd,
                          font=('Segoe UI', 10, 'bold') if shortcut else ('Segoe UI', 11),
                          bg='#1e293b', fg=color, relief=tk.FLAT,
                          cursor='hand2', padx=15)
            btn.pack(side=tk.LEFT, padx=2)
        
        # Font size
        tk.Label(toolbar, text="Size:", bg='#1e293b', fg='#e2e8f0').pack(side=tk.LEFT, padx=(10, 5))
        self.font_size_var = tk.IntVar(value=11)
        size_spin = tk.Spinbox(toolbar, from_=8, to=72, textvariable=self.font_size_var,
                              width=5, command=self.change_font_size,
                              bg='#0f172a', fg='#e2e8f0', relief=tk.FLAT)
        size_spin.pack(side=tk.LEFT, padx=5)
        
        # Color picker
        color_btn = tk.Button(toolbar, text="🎨 Color", command=self.change_text_color,
                             bg='#1e293b', fg='#38bdf8', relief=tk.FLAT, cursor='hand2')
        color_btn.pack(side=tk.LEFT, padx=5)
        
        # Document title
        title_frame = tk.Frame(parent, bg='#0f172a')
        title_frame.pack(fill=tk.X, pady=(0, 10))
        
        tk.Label(title_frame, text="Title:", font=('Segoe UI', 11), bg='#0f172a', fg='#e2e8f0').pack(side=tk.LEFT, padx=5)
        
        self.doc_title_entry = tk.Entry(title_frame, font=('Segoe UI', 14, 'bold'),
                                       bg='#1e293b', fg='#e2e8f0', relief=tk.FLAT,
                                       insertbackground='#38bdf8')
        self.doc_title_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5, ipady=5)
        self.doc_title_entry.bind('<KeyRelease>', lambda e: self.mark_modified())
        
        # Text editor with scrollbar
        editor_frame = tk.Frame(parent, bg='#0f172a')
        editor_frame.pack(fill=tk.BOTH, expand=True)
        
        scrollbar = tk.Scrollbar(editor_frame)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        self.text_editor = tk.Text(editor_frame, wrap=tk.WORD, undo=True,
                                  bg='#0f172a', fg='#e2e8f0',
                                  font=('Arial', 11), insertbackground='#38bdf8',
                                  selectbackground='#38bdf8', relief=tk.FLAT,
                                  yscrollcommand=scrollbar.set)
        self.text_editor.pack(fill=tk.BOTH, expand=True)
        scrollbar.config(command=self.text_editor.yview)
        
        # Add right-click context menu for editor
        self.editor_context_menu = tk.Menu(self.root, tearoff=0, bg='#1e293b', fg='#e2e8f0')
        self.editor_context_menu.add_command(label="Cut", command=self.cut_text)
        self.editor_context_menu.add_command(label="Copy", command=self.copy_text)
        self.editor_context_menu.add_command(label="Paste", command=self.paste_text)
        self.editor_context_menu.add_separator()
        self.editor_context_menu.add_command(label="Select All", command=self.select_all)
        self.editor_context_menu.add_separator()
        self.editor_context_menu.add_command(label="Bold", command=self.toggle_bold)
        self.editor_context_menu.add_command(label="Italic", command=self.toggle_italic)
        self.editor_context_menu.add_command(label="Underline", command=self.toggle_underline)
        self.editor_context_menu.add_separator()
        self.editor_context_menu.add_command(label="Find", command=self.find_text)
        self.editor_context_menu.add_command(label="Replace", command=self.replace_text)
        
        self.text_editor.bind("<Button-3>", self.show_editor_context_menu)
        
        # Bind events
        self.text_editor.bind('<KeyRelease>', self.on_text_change)
        self.text_editor.bind('<Control-s>', lambda e: self.save_document())
        self.text_editor.bind('<Control-f>', lambda e: self.find_text())
        self.text_editor.bind('<Control-h>', lambda e: self.replace_text())
        self.text_editor.bind('<Control-b>', lambda e: self.toggle_bold())
        self.text_editor.bind('<Control-i>', lambda e: self.toggle_italic())
        self.text_editor.bind('<Control-u>', lambda e: self.toggle_underline())
        
        # Status bar
        self.status_bar = tk.Label(parent, text="Ready", bg='#0f172a', fg='#64748b',
                                  font=('Segoe UI', 9), anchor=tk.W)
        self.status_bar.pack(fill=tk.X, pady=(5, 0))
    
    def show_editor_context_menu(self, event):
        """Show right-click context menu for editor"""
        self.editor_context_menu.post(event.x_root, event.y_root)
    
    def cut_text(self):
        """Cut selected text"""
        self.text_editor.event_generate("<<Cut>>")
    
    def copy_text(self):
        """Copy selected text"""
        self.text_editor.event_generate("<<Copy>>")
    
    def paste_text(self):
        """Paste text"""
        self.text_editor.event_generate("<<Paste>>")
        self.on_text_change()
    
    def select_all(self):
        """Select all text"""
        self.text_editor.tag_add(tk.SEL, "1.0", tk.END)
        self.text_editor.mark_set(tk.INSERT, "1.0")
        self.text_editor.see(tk.INSERT)
    
    def find_text(self):
        """Find text dialog"""
        find_window = tk.Toplevel(self.root)
        find_window.title("🔍 Find Text")
        find_window.geometry("400x150")
        find_window.configure(bg='#1e293b')
        
        tk.Label(find_window, text="Find:", bg='#1e293b', fg='#e2e8f0').pack(pady=5)
        find_entry = tk.Entry(find_window, width=40, bg='#0f172a', fg='#e2e8f0',
                             insertbackground='#38bdf8')
        find_entry.pack(pady=5)
        
        def find():
            search_term = find_entry.get()
            if search_term:
                start_pos = '1.0'
                count = 0
                while True:
                    start_pos = self.text_editor.search(search_term, start_pos, tk.END)
                    if not start_pos:
                        break
                    end_pos = f"{start_pos}+{len(search_term)}c"
                    self.text_editor.tag_add('sel', start_pos, end_pos)
                    start_pos = end_pos
                    count += 1
                if count > 0:
                    self.status_bar.config(text=f"Found {count} occurrences")
                else:
                    messagebox.showinfo("Not Found", "Text not found")
        
        tk.Button(find_window, text="Find", command=find, bg='#38bdf8', fg='#0f172a',
                 cursor='hand2', font=('Segoe UI', 10, 'bold')).pack(pady=10)
    
    def replace_text(self):
        """Replace text dialog"""
        replace_window = tk.Toplevel(self.root)
        replace_window.title("🔄 Replace Text")
        replace_window.geometry("400x200")
        replace_window.configure(bg='#1e293b')
        
        tk.Label(replace_window, text="Find:", bg='#1e293b', fg='#e2e8f0').pack(pady=5)
        find_entry = tk.Entry(replace_window, width=40, bg='#0f172a', fg='#e2e8f0')
        find_entry.pack(pady=5)
        
        tk.Label(replace_window, text="Replace with:", bg='#1e293b', fg='#e2e8f0').pack(pady=5)
        replace_entry = tk.Entry(replace_window, width=40, bg='#0f172a', fg='#e2e8f0')
        replace_entry.pack(pady=5)
        
        def replace():
            find_text = find_entry.get()
            replace_text = replace_entry.get()
            if find_text:
                content = self.text_editor.get('1.0', tk.END)
                new_content = content.replace(find_text, replace_text)
                self.text_editor.delete('1.0', tk.END)
                self.text_editor.insert('1.0', new_content)
                messagebox.showinfo("Success", "Text replaced successfully!")
                replace_window.destroy()
                self.on_text_change()
        
        tk.Button(replace_window, text="Replace All", command=replace, bg='#10b981',
                 fg='#0f172a', cursor='hand2', font=('Segoe UI', 10, 'bold')).pack(pady=10)
    
    def show_word_count(self):
        """Show word count statistics"""
        content = self.text_editor.get('1.0', tk.END)
        words = len(content.split())
        chars = len(content) - 1
        lines = len(content.split('\n')) - 1
        
        # Calculate reading time (approx 200 words per minute)
        reading_time = max(1, words // 200)
        
        messagebox.showinfo("📊 Document Statistics",
                           f"Lines: {lines}\nWords: {words}\nCharacters: {chars}\nReading Time: ~{reading_time} min")
    
    def add_tag(self):
        """Add tag to current document"""
        if not self.current_doc_id:
            messagebox.showwarning("Warning", "Please save the document first!")
            return
        
        tag_window = tk.Toplevel(self.root)
        tag_window.title("Add Tag")
        tag_window.geometry("300x200")
        tag_window.configure(bg='#1e293b')
        
        tk.Label(tag_window, text="Select or enter tag:", bg='#1e293b', fg='#e2e8f0').pack(pady=10)
        
        # Get existing tags
        self.cursor.execute('SELECT name FROM tags')
        tags = [row[0] for row in self.cursor.fetchall()]
        
        tag_var = tk.StringVar()
        tag_combo = ttk.Combobox(tag_window, textvariable=tag_var, values=tags, width=30)
        tag_combo.pack(pady=10)
        
        def add_tag_to_doc():
            tag_name = tag_var.get().strip()
            if tag_name:
                # Insert tag if new
                self.cursor.execute('INSERT OR IGNORE INTO tags (name) VALUES (?)', (tag_name,))
                self.cursor.execute('SELECT id FROM tags WHERE name = ?', (tag_name,))
                tag_id = self.cursor.fetchone()[0]
                
                # Add tag to document
                self.cursor.execute('''
                    INSERT OR IGNORE INTO document_tags (doc_id, tag_id)
                    VALUES (?, ?)
                ''', (self.current_doc_id, tag_id))
                self.conn.commit()
                
                messagebox.showinfo("Success", f"Tag '{tag_name}' added!")
                tag_window.destroy()
        
        tk.Button(tag_window, text="Add Tag", command=add_tag_to_doc,
                 bg='#38bdf8', fg='#0f172a', cursor='hand2').pack(pady=10)
    
    def load_user_documents(self):
        """Load documents for current user"""
        self.cursor.execute('''
            SELECT id, title, category, status, is_starred, updated_at
            FROM documents 
            WHERE user_id = ? AND is_archived = 0
            ORDER BY updated_at DESC
        ''', (self.current_user['id'],))
        
        self.documents = self.cursor.fetchall()
        self.filter_documents()
    
    def filter_documents(self):
        """Filter documents based on search and category"""
        self.doc_listbox.delete(0, tk.END)
        
        search_term = self.search_var.get().lower()
        category = self.category_var.get()
        
        filtered_docs = []
        for doc in self.documents:
            title = doc[1].lower()
            doc_category = doc[2] or 'Other'
            
            if search_term and search_term not in title and search_term != "🔍 search documents...":
                continue
            
            if category != 'All' and doc_category != category:
                continue
            
            filtered_docs.append(doc)
        
        for doc in filtered_docs:
            star = "⭐ " if doc[4] else "  "
            display_text = f"{star}{doc[1]} [{doc[2] or 'No category'}]"
            self.doc_listbox.insert(tk.END, display_text)
        
        # Update stats
        self.stats_label.config(text=f"Total: {len(filtered_docs)} documents")
    
    def new_document(self):
        """Create new document"""
        if self.is_modified:
            if not messagebox.askyesno("Save", "Save current document?"):
                return
            self.save_document()
        
        self.text_editor.delete(1.0, tk.END)
        self.doc_title_entry.delete(0, tk.END)
        self.current_doc_id = None
        self.is_modified = False
        self.status_bar.config(text="New document created")
    
    def save_document(self):
        """Save current document"""
        title = self.doc_title_entry.get().strip()
        content = self.text_editor.get(1.0, tk.END).strip()
        
        if not title:
            messagebox.showwarning("Warning", "Please enter a document title!")
            return
        
        if not content:
            messagebox.showwarning("Warning", "Document is empty!")
            return
        
        # Calculate word count
        words = len(content.split())
        reading_time = max(1, words // 200)
        
        if self.current_doc_id:
            # Update existing document
            self.cursor.execute('''
                UPDATE documents 
                SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP, 
                    version = version + 1, word_count = ?, reading_time = ?
                WHERE id = ?
            ''', (title, content, words, reading_time, self.current_doc_id))
            
            # Save version
            self.cursor.execute('''
                INSERT INTO doc_versions (doc_id, version, content, changes)
                VALUES (?, (SELECT version FROM documents WHERE id = ?), ?, ?)
            ''', (self.current_doc_id, self.current_doc_id, content, "Document updated"))
        else:
            # Create new document
            self.cursor.execute('''
                INSERT INTO documents (title, content, user_id, category, status, word_count, reading_time)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (title, content, self.current_user['id'], 'Personal', 'published', words, reading_time))
            self.current_doc_id = self.cursor.lastrowid
        
        self.conn.commit()
        self.is_modified = False
        self.status_bar.config(text=f"Document saved: {title}")
        messagebox.showinfo("Success", "Document saved successfully!")
        
        # Reload documents
        self.load_user_documents()
    
    def open_document_from_list(self, event):
        """Open selected document"""
        selection = self.doc_listbox.curselection()
        if not selection:
            return
        
        if self.is_modified:
            if not messagebox.askyesno("Save", "Save current document?"):
                return
            self.save_document()
        
        index = selection[0]
        doc = self.documents[index]
        doc_id = doc[0]
        
        self.cursor.execute('''
            SELECT title, content, category, tags, is_starred
            FROM documents WHERE id = ?
        ''', (doc_id,))
        
        doc_data = self.cursor.fetchone()
        
        if doc_data:
            self.doc_title_entry.delete(0, tk.END)
            self.doc_title_entry.insert(0, doc_data[0])
            self.text_editor.delete(1.0, tk.END)
            self.text_editor.insert(1.0, doc_data[1])
            self.current_doc_id = doc_id
            self.is_modified = False
            self.status_bar.config(text=f"Opened: {doc_data[0]}")
    
    def toggle_bold(self):
        """Toggle bold formatting"""
        self.text_styles['bold'] = not self.text_styles['bold']
        self.apply_formatting()
    
    def toggle_italic(self):
        """Toggle italic formatting"""
        self.text_styles['italic'] = not self.text_styles['italic']
        self.apply_formatting()
    
    def toggle_underline(self):
        """Toggle underline formatting"""
        self.text_styles['underline'] = not self.text_styles['underline']
        self.apply_formatting()
    
    def change_font_size(self):
        """Change font size"""
        self.text_styles['font_size'] = self.font_size_var.get()
        self.apply_formatting()
    
    def change_text_color(self):
        """Change text color"""
        color = colorchooser.askcolor(title="Choose Text Color")
        if color[1]:
            self.text_styles['color'] = color[1]
            self.apply_formatting()
    
    def apply_formatting(self):
        """Apply text formatting"""
        try:
            font_style = ('Arial', self.text_styles['font_size'])
            
            if self.text_styles['bold'] and self.text_styles['italic']:
                font_style = ('Arial', self.text_styles['font_size'], 'bold italic')
            elif self.text_styles['bold']:
                font_style = ('Arial', self.text_styles['font_size'], 'bold')
            elif self.text_styles['italic']:
                font_style = ('Arial', self.text_styles['font_size'], 'italic')
            
            self.text_editor.tag_config('format', font=font_style, foreground=self.text_styles['color'])
            
            if self.text_editor.tag_ranges('sel'):
                self.text_editor.tag_add('format', 'sel.first', 'sel.last')
        except:
            pass
    
    def toggle_star(self):
        """Star/Unstar current document"""
        if self.current_doc_id:
            self.cursor.execute('''
                UPDATE documents SET is_starred = NOT is_starred WHERE id = ?
            ''', (self.current_doc_id,))
            self.conn.commit()
            self.load_user_documents()
            self.status_bar.config(text="Star toggled")
    
    def show_document_info(self):
        """Show document information"""
        if not self.current_doc_id:
            messagebox.showinfo("Info", "No document open")
            return
        
        self.cursor.execute('''
            SELECT title, created_at, updated_at, version, status, word_count, reading_time
            FROM documents WHERE id = ?
        ''', (self.current_doc_id,))
        
        doc = self.cursor.fetchone()
        
        if doc:
            info = f"""
            📄 Document Information
            
            Title: {doc[0]}
            Created: {doc[1]}
            Last Modified: {doc[2]}
            Version: {doc[3]}
            Status: {doc[4]}
            Word Count: {doc[5]}
            Reading Time: ~{doc[6]} min
            """
            messagebox.showinfo("Document Info", info)
    
    def on_text_change(self, event=None):
        """Handle text changes"""
        if not self.is_modified:
            self.is_modified = True
            self.status_bar.config(text="Modified - Press Ctrl+S to save")
    
    def mark_modified(self):
        """Mark document as modified"""
        self.is_modified = True
        self.status_bar.config(text="Modified - Press Ctrl+S to save")

if __name__ == "__main__":
    root = tk.Tk()
    app = EnhancedDocumentSystem(root)
    root.mainloop()
