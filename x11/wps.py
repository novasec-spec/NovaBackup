#!/usr/bin/env python3
"""
Professional Document Management System
Features: Document creation, user management, database storage, rich text editing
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

class DocumentManagementSystem:
    def __init__(self, root):
        self.root = root
        self.root.title("📄 DocuPro - Professional Document Management System")
        self.root.geometry("1400x800")
        self.root.configure(bg='#0f172a')
        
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
                last_login TIMESTAMP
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
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Document versions table (for version control)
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
        
        # Create admin user if not exists
        admin_pass = hashlib.sha256("admin123".encode()).hexdigest()
        self.cursor.execute('''
            INSERT OR IGNORE INTO users (username, password, full_name, role)
            VALUES (?, ?, ?, ?)
        ''', ('admin', admin_pass, 'System Administrator', 'admin'))
        
        self.conn.commit()
    
    def create_login_screen(self):
        """Create modern login interface"""
        # Clear existing widgets
        for widget in self.root.winfo_children():
            widget.destroy()
        
        # Main container with gradient effect
        main_frame = tk.Frame(self.root, bg='#0f172a')
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Center frame for login
        center_frame = tk.Frame(main_frame, bg='#1e293b', relief=tk.RAISED, bd=0)
        center_frame.place(relx=0.5, rely=0.5, anchor=tk.CENTER, width=400, height=500)
        
        # Logo/Title
        title_label = tk.Label(center_frame, text="📄 DocuPro", 
                               font=('Segoe UI', 32, 'bold'),
                               bg='#1e293b', fg='#38bdf8')
        title_label.pack(pady=30)
        
        subtitle = tk.Label(center_frame, text="Professional Document Management",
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
        logo = tk.Label(nav_frame, text="📄 DocuPro", font=('Segoe UI', 18, 'bold'),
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
        
        # Stats frame
        stats_frame = tk.Frame(parent, bg='#1e293b', height=100)
        stats_frame.pack(fill=tk.X, side=tk.BOTTOM, padx=15, pady=15)
        
        self.stats_label = tk.Label(stats_frame, text="", font=('Segoe UI', 9),
                                   bg='#1e293b', fg='#64748b')
        self.stats_label.pack()
    
    def create_document_editor(self, parent):
        """Create rich text document editor"""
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
            ("⭐", self.toggle_star, None, '#f59e0b')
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
        
        # Bind events
        self.text_editor.bind('<KeyRelease>', self.on_text_change)
        self.text_editor.bind('<Control-s>', lambda e: self.save_document())
        
        # Status bar
        self.status_bar = tk.Label(parent, text="Ready", bg='#0f172a', fg='#64748b',
                                  font=('Segoe UI', 9), anchor=tk.W)
        self.status_bar.pack(fill=tk.X, pady=(5, 0))
    
    def load_user_documents(self):
        """Load documents for current user"""
        self.cursor.execute('''
            SELECT id, title, category, status, is_starred, updated_at
            FROM documents 
            WHERE user_id = ?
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
        
        if self.current_doc_id:
            # Update existing document
            self.cursor.execute('''
                UPDATE documents 
                SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP, version = version + 1
                WHERE id = ?
            ''', (title, content, self.current_doc_id))
            
            # Save version
            self.cursor.execute('''
                INSERT INTO doc_versions (doc_id, version, content, changes)
                VALUES (?, (SELECT version FROM documents WHERE id = ?), ?, ?)
            ''', (self.current_doc_id, self.current_doc_id, content, "Document updated"))
        else:
            # Create new document
            self.cursor.execute('''
                INSERT INTO documents (title, content, user_id, category, status)
                VALUES (?, ?, ?, ?, ?)
            ''', (title, content, self.current_user['id'], 'Personal', 'published'))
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
            current_pos = self.text_editor.index(tk.INSERT)
            font_style = ('Arial', self.text_styles['font_size'])
            
            if self.text_styles['bold']:
                font_style = ('Arial', self.text_styles['font_size'], 'bold')
            if self.text_styles['italic']:
                font_style = ('Arial', self.text_styles['font_size'], 'italic')
            
            self.text_editor.tag_config('format', font=font_style, foreground=self.text_styles['color'])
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
            SELECT title, created_at, updated_at, version, status
            FROM documents WHERE id = ?
        ''', (self.current_doc_id,))
        
        doc = self.cursor.fetchone()
        
        if doc:
            info = f"""
            Document Information:
            
            Title: {doc[0]}
            Created: {doc[1]}
            Last Modified: {doc[2]}
            Version: {doc[3]}
            Status: {doc[4]}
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
    app = DocumentManagementSystem(root)
    root.mainloop()
