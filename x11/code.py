#!/usr/bin/env python3
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, font, colorchooser
import os
import subprocess
from datetime import datetime
import re

class ModernCodeEditor:
    def __init__(self, root):
        self.root = root
        self.root.title("✨ CodeCraft Pro - Modern Code Editor ✨")
        self.root.geometry("1200x700")
        
        # Set window icon and background
        self.root.configure(bg='#1e1e2e')
        
        # Variables
        self.current_file = None
        self.modified = False
        self.font_size = 12
        self.theme = "dark"
        self.zoom_level = 0
        
        # Syntax highlighting color schemes
        self.syntax_colors = {
            'dark': {
                'bg': '#1e1e2e',
                'fg': '#cdd6f4',
                'keyword': '#cba6f7',
                'string': '#a6e3a1',
                'comment': '#6c7086',
                'number': '#fab387',
                'function': '#89b4fa',
                'operator': '#f38ba8'
            },
            'light': {
                'bg': '#ffffff',
                'fg': '#4c4f69',
                'keyword': '#8839ef',
                'string': '#40a02b',
                'comment': '#9ca0b0',
                'number': '#fe640b',
                'function': '#1e66f5',
                'operator': '#d20f39'
            }
        }
        
        # Create UI
        self.create_menu_bar()
        self.create_toolbar()
        self.create_status_bar()
        self.create_editor()
        self.create_sidebar()
        
        # Bind events
        self.bind_events()
        
        # Start with new file
        self.new_file()
        
        # Update status
        self.update_status()
        
        # Apply initial styling
        self.apply_styling()
    
    def create_menu_bar(self):
        """Create menu bar with gradient effect"""
        menubar = tk.Menu(self.root, bg='#1e1e2e', fg='#cdd6f4', activebackground='#313244', activeforeground='#89b4fa')
        self.root.config(menu=menubar)
        
        # File menu
        file_menu = tk.Menu(menubar, tearoff=0, bg='#1e1e2e', fg='#cdd6f4')
        menubar.add_cascade(label="📁 File", menu=file_menu)
        file_menu.add_command(label="📄 New", command=self.new_file, accelerator="Ctrl+N")
        file_menu.add_command(label="📂 Open", command=self.open_file, accelerator="Ctrl+O")
        file_menu.add_command(label="💾 Save", command=self.save_file, accelerator="Ctrl+S")
        file_menu.add_command(label="💿 Save As", command=self.save_as_file, accelerator="Ctrl+Shift+S")
        file_menu.add_separator()
        file_menu.add_command(label="🚪 Exit", command=self.exit_editor, accelerator="Ctrl+Q")
        
        # Edit menu
        edit_menu = tk.Menu(menubar, tearoff=0, bg='#1e1e2e', fg='#cdd6f4')
        menubar.add_cascade(label="✏️ Edit", menu=edit_menu)
        edit_menu.add_command(label="↩️ Undo", command=self.undo, accelerator="Ctrl+Z")
        edit_menu.add_command(label="↪️ Redo", command=self.redo, accelerator="Ctrl+Y")
        edit_menu.add_separator()
        edit_menu.add_command(label="✂️ Cut", command=self.cut, accelerator="Ctrl+X")
        edit_menu.add_command(label="📋 Copy", command=self.copy, accelerator="Ctrl+C")
        edit_menu.add_command(label="📌 Paste", command=self.paste, accelerator="Ctrl+V")
        edit_menu.add_separator()
        edit_menu.add_command(label="🔍 Find", command=self.find_text, accelerator="Ctrl+F")
        edit_menu.add_command(label="🔄 Replace", command=self.replace_text, accelerator="Ctrl+H")
        
        # View menu
        view_menu = tk.Menu(menubar, tearoff=0, bg='#1e1e2e', fg='#cdd6f4')
        menubar.add_cascade(label="👁️ View", menu=view_menu)
        view_menu.add_command(label="🔍 Zoom In", command=self.zoom_in, accelerator="Ctrl++")
        view_menu.add_command(label="🔍 Zoom Out", command=self.zoom_out, accelerator="Ctrl+-")
        view_menu.add_command(label="🔄 Reset Zoom", command=self.reset_zoom, accelerator="Ctrl+0")
        view_menu.add_separator()
        view_menu.add_command(label="🌙 Dark Theme", command=lambda: self.change_theme('dark'))
        view_menu.add_command(label="☀️ Light Theme", command=lambda: self.change_theme('light'))
        
        # Tools menu
        tools_menu = tk.Menu(menubar, tearoff=0, bg='#1e1e2e', fg='#cdd6f4')
        menubar.add_cascade(label="🛠️ Tools", menu=tools_menu)
        tools_menu.add_command(label="📊 Word Count", command=self.word_count)
        tools_menu.add_command(label="📅 Insert Date/Time", command=self.insert_datetime)
        tools_menu.add_command(label="🎨 Change Font", command=self.change_font)
        tools_menu.add_command(label="🎨 Change Background Color", command=self.change_bg_color)
        
        # Help menu
        help_menu = tk.Menu(menubar, tearoff=0, bg='#1e1e2e', fg='#cdd6f4')
        menubar.add_cascade(label="❓ Help", menu=help_menu)
        help_menu.add_command(label="📖 About", command=self.show_about)
        help_menu.add_command(label="⌨️ Shortcuts", command=self.show_shortcuts)
    
    def create_toolbar(self):
        """Create modern gradient toolbar"""
        toolbar_frame = tk.Frame(self.root, bg='#313244', height=45)
        toolbar_frame.pack(fill=tk.X, padx=10, pady=(10, 5))
        
        button_style = {
            'bg': '#45475a',
            'fg': '#cdd6f4',
            'font': ('Segoe UI', 11),
            'relief': tk.FLAT,
            'cursor': 'hand2',
            'padx': 10,
            'pady': 5
        }
        
        # Tool buttons
        buttons = [
            ("📄 New", self.new_file), ("📂 Open", self.open_file), ("💾 Save", self.save_file),
            ("✂️ Cut", self.cut), ("📋 Copy", self.copy), ("📌 Paste", self.paste),
            ("🔍 Find", self.find_text), ("🎨 Theme", lambda: self.change_theme('dark'))
        ]
        
        for text, command in buttons:
            btn = tk.Button(toolbar_frame, text=text, command=command, **button_style)
            btn.pack(side=tk.LEFT, padx=2)
            
            # Hover effect
            def on_enter(e, btn=btn):
                btn.config(bg='#6c7086')
            
            def on_leave(e, btn=btn):
                btn.config(bg='#45475a')
            
            btn.bind("<Enter>", on_enter)
            btn.bind("<Leave>", on_leave)
    
    def create_editor(self):
        """Create main editor with syntax highlighting"""
        # Main container frame
        main_container = tk.Frame(self.root, bg='#1e1e2e')
        main_container.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)
        
        # Line numbers frame
        line_frame = tk.Frame(main_container, bg='#181825', width=50)
        line_frame.pack(side=tk.LEFT, fill=tk.Y)
        line_frame.pack_propagate(False)
        
        self.line_numbers = tk.Text(line_frame, width=5, padx=5, pady=5, takefocus=0,
                                   bg='#181825', fg='#6c7086', font=('Consolas', self.font_size),
                                   relief=tk.FLAT, state=tk.DISABLED)
        self.line_numbers.pack(fill=tk.Y, expand=True)
        
        # Text editor with scrollbars
        text_frame = tk.Frame(main_container, bg='#1e1e2e')
        text_frame.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        
        # Vertical scrollbar
        v_scrollbar = ttk.Scrollbar(text_frame)
        v_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        # Horizontal scrollbar
        h_scrollbar = ttk.Scrollbar(text_frame, orient=tk.HORIZONTAL)
        h_scrollbar.pack(side=tk.BOTTOM, fill=tk.X)
        
        # Text widget
        self.text_area = tk.Text(text_frame, wrap=tk.NONE, undo=True, autoseparators=True,
                                 maxundo=100, bg='#1e1e2e', fg='#cdd6f4',
                                 insertbackground='#f9e2af', selectbackground='#45475a',
                                 font=('Consolas', self.font_size), relief=tk.FLAT,
                                 yscrollcommand=v_scrollbar.set, xscrollcommand=h_scrollbar.set)
        self.text_area.pack(fill=tk.BOTH, expand=True)
        
        v_scrollbar.config(command=self.text_area.yview)
        h_scrollbar.config(command=self.text_area.xview)
        
        # Configure tags for syntax highlighting
        self.configure_tags()
    
    def configure_tags(self):
        """Configure text tags for syntax highlighting"""
        colors = self.syntax_colors[self.theme]
        
        self.text_area.tag_configure("keyword", foreground=colors['keyword'])
        self.text_area.tag_configure("string", foreground=colors['string'])
        self.text_area.tag_configure("comment", foreground=colors['comment'])
        self.text_area.tag_configure("number", foreground=colors['number'])
        self.text_area.tag_configure("function", foreground=colors['function'])
        self.text_area.tag_configure("operator", foreground=colors['operator'])
    
    def create_sidebar(self):
        """Create right sidebar with file info"""
        sidebar = tk.Frame(self.root, bg='#181825', width=250)
        sidebar.pack(side=tk.RIGHT, fill=tk.Y, padx=(0, 10), pady=(5, 10))
        
        # Sidebar title
        title = tk.Label(sidebar, text="📊 INFO", bg='#181825', fg='#89b4fa',
                        font=('Segoe UI', 12, 'bold'))
        title.pack(pady=10)
        
        # File info frame
        info_frame = tk.Frame(sidebar, bg='#1e1e2e', relief=tk.RAISED, bd=1)
        info_frame.pack(fill=tk.X, padx=10, pady=5)
        
        self.file_name_label = tk.Label(info_frame, text="File: None", bg='#1e1e2e',
                                       fg='#cdd6f4', font=('Segoe UI', 10), wraplength=220)
        self.file_name_label.pack(pady=5, padx=10, anchor=tk.W)
        
        self.file_size_label = tk.Label(info_frame, text="Size: 0 bytes", bg='#1e1e2e',
                                       fg='#cdd6f4', font=('Segoe UI', 10))
        self.file_size_label.pack(pady=5, padx=10, anchor=tk.W)
        
        # Stats frame
        stats_frame = tk.Frame(sidebar, bg='#1e1e2e', relief=tk.RAISED, bd=1)
        stats_frame.pack(fill=tk.X, padx=10, pady=5)
        
        stats_title = tk.Label(stats_frame, text="📈 STATISTICS", bg='#1e1e2e',
                              fg='#a6e3a1', font=('Segoe UI', 10, 'bold'))
        stats_title.pack(pady=5)
        
        self.lines_label = tk.Label(stats_frame, text="Lines: 0", bg='#1e1e2e',
                                   fg='#cdd6f4', font=('Segoe UI', 10))
        self.lines_label.pack(pady=2)
        
        self.words_label = tk.Label(stats_frame, text="Words: 0", bg='#1e1e2e',
                                   fg='#cdd6f4', font=('Segoe UI', 10))
        self.words_label.pack(pady=2)
        
        self.chars_label = tk.Label(stats_frame, text="Chars: 0", bg='#1e1e2e',
                                   fg='#cdd6f4', font=('Segoe UI', 10))
        self.chars_label.pack(pady=2)
        
        # Color palette frame
        color_frame = tk.Frame(sidebar, bg='#1e1e2e', relief=tk.RAISED, bd=1)
        color_frame.pack(fill=tk.X, padx=10, pady=5)
        
        color_title = tk.Label(color_frame, text="🎨 QUICK COLORS", bg='#1e1e2e',
                              fg='#fab387', font=('Segoe UI', 10, 'bold'))
        color_title.pack(pady=5)
        
        colors_row = tk.Frame(color_frame, bg='#1e1e2e')
        colors_row.pack(pady=5)
        
        color_palette = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9']
        for color in color_palette:
            color_btn = tk.Button(colors_row, bg=color, width=3, height=1,
                                 command=lambda c=color: self.highlight_color(c),
                                 relief=tk.FLAT, cursor='hand2')
            color_btn.pack(side=tk.LEFT, padx=2)
    
    def create_status_bar(self):
        """Create status bar at bottom"""
        self.status_bar = tk.Frame(self.root, bg='#313244', height=30)
        self.status_bar.pack(side=tk.BOTTOM, fill=tk.X)
        
        self.status_label = tk.Label(self.status_bar, text="Ready", bg='#313244',
                                     fg='#a6e3a1', font=('Segoe UI', 9))
        self.status_label.pack(side=tk.LEFT, padx=10)
        
        self.cursor_label = tk.Label(self.status_bar, text="Ln 1, Col 1", bg='#313244',
                                     fg='#89b4fa', font=('Segoe UI', 9))
        self.cursor_label.pack(side=tk.RIGHT, padx=10)
        
        self.modified_label = tk.Label(self.status_bar, text="", bg='#313244',
                                       fg='#f9e2af', font=('Segoe UI', 9))
        self.modified_label.pack(side=tk.RIGHT, padx=10)
    
    def bind_events(self):
        """Bind keyboard shortcuts and events"""
        self.text_area.bind('<KeyRelease>', self.on_text_change)
        self.text_area.bind('<KeyRelease>', self.syntax_highlight, add='+')
        self.text_area.bind('<ButtonRelease-1>', self.update_cursor_position)
        self.text_area.bind('<KeyRelease>', self.update_cursor_position, add='+')
        
        # Keyboard shortcuts
        self.root.bind('<Control-n>', lambda e: self.new_file())
        self.root.bind('<Control-o>', lambda e: self.open_file())
        self.root.bind('<Control-s>', lambda e: self.save_file())
        self.root.bind('<Control-S>', lambda e: self.save_as_file())
        self.root.bind('<Control-q>', lambda e: self.exit_editor())
        self.root.bind('<Control-z>', lambda e: self.undo())
        self.root.bind('<Control-y>', lambda e: self.redo())
        self.root.bind('<Control-x>', lambda e: self.cut())
        self.root.bind('<Control-c>', lambda e: self.copy())
        self.root.bind('<Control-v>', lambda e: self.paste())
        self.root.bind('<Control-f>', lambda e: self.find_text())
        self.root.bind('<Control-h>', lambda e: self.replace_text())
        self.root.bind('<Control-plus>', lambda e: self.zoom_in())
        self.root.bind('<Control-minus>', lambda e: self.zoom_out())
        self.root.bind('<Control-0>', lambda e: self.reset_zoom())
    
    def apply_styling(self):
        """Apply modern styling to widgets"""
        style = ttk.Style()
        style.theme_use('clam')
        
        style.configure('TScrollbar', background='#313244', troughcolor='#1e1e2e',
                       arrowcolor='#cdd6f4', bordercolor='#1e1e2e')
        
        style.configure('TButton', background='#45475a', foreground='#cdd6f4',
                       font=('Segoe UI', 10), padding=5)
    
    def syntax_highlight(self, event=None):
        """Apply syntax highlighting to the text"""
        # Remove all tags
        for tag in ['keyword', 'string', 'comment', 'number', 'function', 'operator']:
            self.text_area.tag_remove(tag, '1.0', tk.END)
        
        content = self.text_area.get('1.0', tk.END)
        
        # Highlight keywords
        keywords = ['def', 'class', 'import', 'from', 'return', 'if', 'else', 'elif', 'for',
                   'while', 'try', 'except', 'finally', 'with', 'as', 'lambda', 'yield',
                   'True', 'False', 'None', 'and', 'or', 'not', 'in', 'is']
        
        for keyword in keywords:
            start_pos = '1.0'
            while True:
                start_pos = self.text_area.search(rf'\y{keyword}\y', start_pos, tk.END, regexp=True)
                if not start_pos:
                    break
                end_pos = f"{start_pos}+{len(keyword)}c"
                self.text_area.tag_add('keyword', start_pos, end_pos)
                start_pos = end_pos
        
        # Highlight strings
        start_pos = '1.0'
        while True:
            start_pos = self.text_area.search(r'\"[^\"]*\"', start_pos, tk.END, regexp=True)
            if not start_pos:
                break
            end_pos = self.text_area.search(r'\"', start_pos + '+1c', tk.END, regexp=True)
            if end_pos:
                end_pos = f"{end_pos}+1c"
                self.text_area.tag_add('string', start_pos, end_pos)
                start_pos = end_pos
        
        # Highlight numbers
        start_pos = '1.0'
        while True:
            start_pos = self.text_area.search(r'\b\d+\b', start_pos, tk.END, regexp=True)
            if not start_pos:
                break
            end_pos = f"{start_pos}+{len(self.text_area.get(start_pos, f'{start_pos} wordend'))}c"
            self.text_area.tag_add('number', start_pos, end_pos)
            start_pos = end_pos
        
        # Highlight comments
        start_pos = '1.0'
        while True:
            start_pos = self.text_area.search(r'#.*$', start_pos, tk.END, regexp=True)
            if not start_pos:
                break
            end_pos = f"{start_pos}+{len(self.text_area.get(start_pos, f'{start_pos} lineend'))}c"
            self.text_area.tag_add('comment', start_pos, end_pos)
            start_pos = end_pos
    
    def update_line_numbers(self):
        """Update line numbers display"""
        self.line_numbers.config(state=tk.NORMAL)
        self.line_numbers.delete('1.0', tk.END)
        
        lines = int(self.text_area.index('end-1c').split('.')[0])
        line_numbers_str = '\n'.join(str(i) for i in range(1, lines + 1))
        self.line_numbers.insert('1.0', line_numbers_str)
        self.line_numbers.config(state=tk.DISABLED)
        
        # Sync scrolling
        self.line_numbers.yview_moveto(self.text_area.yview()[0])
    
    def update_cursor_position(self, event=None):
        """Update cursor position in status bar"""
        cursor_pos = self.text_area.index(tk.INSERT)
        line, col = cursor_pos.split('.')
        self.cursor_label.config(text=f"Ln {line}, Col {int(col)+1}")
        self.update_line_numbers()
        self.update_stats()
    
    def update_stats(self):
        """Update file statistics"""
        content = self.text_area.get('1.0', tk.END)
        lines = len(content.split('\n')) - 1
        words = len(content.split())
        chars = len(content) - 1
        
        self.lines_label.config(text=f"Lines: {lines}")
        self.words_label.config(text=f"Words: {words}")
        self.chars_label.config(text=f"Chars: {chars}")
    
    def on_text_change(self, event=None):
        """Handle text changes"""
        if not self.modified:
            self.modified = True
            self.modified_label.config(text="● Modified")
            self.update_status()
        self.syntax_highlight()
        self.update_stats()
    
    def update_status(self):
        """Update status bar"""
        if self.current_file:
            file_name = os.path.basename(self.current_file)
            file_size = os.path.getsize(self.current_file) if os.path.exists(self.current_file) else 0
            self.file_name_label.config(text=f"File: {file_name}")
            self.file_size_label.config(text=f"Size: {file_size} bytes")
            self.status_label.config(text=f"Editing: {file_name}")
        else:
            self.file_name_label.config(text="File: Untitled")
            self.status_label.config(text="New file")
    
    def new_file(self):
        """Create new file"""
        if self.modified:
            if not messagebox.askyesno("Save?", "Save changes before creating new file?"):
                return
            self.save_file()
        
        self.text_area.delete('1.0', tk.END)
        self.current_file = None
        self.modified = False
        self.modified_label.config(text="")
        self.update_status()
        self.update_stats()
    
    def open_file(self):
        """Open file"""
        if self.modified:
            if not messagebox.askyesno("Save?", "Save changes before opening file?"):
                return
            self.save_file()
        
        file_path = filedialog.askopenfilename(
            title="Open File",
            filetypes=[("All Files", "*.*"), ("Python Files", "*.py"), ("Text Files", "*.txt")]
        )
        
        if file_path:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                self.text_area.delete('1.0', tk.END)
                self.text_area.insert('1.0', content)
                self.current_file = file_path
                self.modified = False
                self.modified_label.config(text="")
                self.update_status()
                self.update_stats()
                self.syntax_highlight()
                messagebox.showinfo("Success", f"File opened: {os.path.basename(file_path)}")
            except Exception as e:
                messagebox.showerror("Error", f"Cannot open file: {str(e)}")
    
    def save_file(self):
        """Save file"""
        if self.current_file:
            try:
                content = self.text_area.get('1.0', tk.END)
                with open(self.current_file, 'w', encoding='utf-8') as f:
                    f.write(content)
                self.modified = False
                self.modified_label.config(text="")
                self.update_status()
                messagebox.showinfo("Success", "File saved successfully!")
            except Exception as e:
                messagebox.showerror("Error", f"Cannot save file: {str(e)}")
        else:
            self.save_as_file()
    
    def save_as_file(self):
        """Save as new file"""
        file_path = filedialog.asksaveasfilename(
            title="Save As",
            defaultextension=".txt",
            filetypes=[("All Files", "*.*"), ("Python Files", "*.py"), ("Text Files", "*.txt")]
        )
        
        if file_path:
            self.current_file = file_path
            self.save_file()
    
    def find_text(self):
        """Find text dialog"""
        find_window = tk.Toplevel(self.root)
        find_window.title("🔍 Find Text")
        find_window.geometry("400x150")
        find_window.configure(bg='#1e1e2e')
        
        tk.Label(find_window, text="Find:", bg='#1e1e2e', fg='#cdd6f4').pack(pady=5)
        find_entry = tk.Entry(find_window, width=40, bg='#313244', fg='#cdd6f4',
                             insertbackground='#f9e2af')
        find_entry.pack(pady=5)
        
        def find():
            search_term = find_entry.get()
            if search_term:
                start_pos = '1.0'
                while True:
                    start_pos = self.text_area.search(search_term, start_pos, tk.END)
                    if not start_pos:
                        break
                    end_pos = f"{start_pos}+{len(search_term)}c"
                    self.text_area.tag_add('sel', start_pos, end_pos)
                    start_pos = end_pos
        
        tk.Button(find_window, text="Find", command=find, bg='#89b4fa', fg='#1e1e2e',
                 cursor='hand2', font=('Segoe UI', 10, 'bold')).pack(pady=10)
    
    def replace_text(self):
        """Replace text dialog"""
        replace_window = tk.Toplevel(self.root)
        replace_window.title("🔄 Replace Text")
        replace_window.geometry("400x200")
        replace_window.configure(bg='#1e1e2e')
        
        tk.Label(replace_window, text="Find:", bg='#1e1e2e', fg='#cdd6f4').pack(pady=5)
        find_entry = tk.Entry(replace_window, width=40, bg='#313244', fg='#cdd6f4')
        find_entry.pack(pady=5)
        
        tk.Label(replace_window, text="Replace with:", bg='#1e1e2e', fg='#cdd6f4').pack(pady=5)
        replace_entry = tk.Entry(replace_window, width=40, bg='#313244', fg='#cdd6f4')
        replace_entry.pack(pady=5)
        
        def replace():
            find_text = find_entry.get()
            replace_text = replace_entry.get()
            if find_text:
                content = self.text_area.get('1.0', tk.END)
                new_content = content.replace(find_text, replace_text)
                self.text_area.delete('1.0', tk.END)
                self.text_area.insert('1.0', new_content)
                messagebox.showinfo("Success", "Text replaced successfully!")
                replace_window.destroy()
        
        tk.Button(replace_window, text="Replace All", command=replace, bg='#a6e3a1',
                 fg='#1e1e2e', cursor='hand2', font=('Segoe UI', 10, 'bold')).pack(pady=10)
    
    def word_count(self):
        """Show word count"""
        content = self.text_area.get('1.0', tk.END)
        words = len(content.split())
        chars = len(content) - 1
        lines = len(content.split('\n')) - 1
        
        messagebox.showinfo("📊 Statistics",
                           f"Lines: {lines}\nWords: {words}\nCharacters: {chars}")
    
    def insert_datetime(self):
        """Insert current date and time"""
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.text_area.insert(tk.INSERT, now)
    
    def change_font(self):
        """Change editor font"""
        font_window = tk.Toplevel(self.root)
        font_window.title("Change Font")
        font_window.geometry("300x150")
        font_window.configure(bg='#1e1e2e')
        
        tk.Label(font_window, text="Font Size:", bg='#1e1e2e', fg='#cdd6f4').pack(pady=10)
        size_var = tk.IntVar(value=self.font_size)
        size_spinbox = tk.Spinbox(font_window, from_=8, to=72, textvariable=size_var,
                                 bg='#313244', fg='#cdd6f4', width=10)
        size_spinbox.pack(pady=5)
        
        def apply_font():
            new_size = size_var.get()
            self.font_size = new_size
            current_font = self.text_area.cget('font')
            self.text_area.config(font=('Consolas', new_size))
            self.line_numbers.config(font=('Consolas', new_size))
            font_window.destroy()
        
        tk.Button(font_window, text="Apply", command=apply_font, bg='#89b4fa',
                 fg='#1e1e2e', cursor='hand2').pack(pady=10)
    
    def change_bg_color(self):
        """Change background color"""
        color = colorchooser.askcolor(title="Choose Background Color")
        if color[1]:
            self.text_area.config(bg=color[1])
            self.line_numbers.config(bg=color[1])
    
    def highlight_color(self, color):
        """Highlight selected color"""
        self.text_area.tag_add('sel', 'sel.first', 'sel.last')
        self.text_area.insert(tk.INSERT, f"\\color{{{color}}}")
    
    def zoom_in(self):
        """Increase font size"""
        self.font_size += 1
        self.text_area.config(font=('Consolas', self.font_size))
        self.line_numbers.config(font=('Consolas', self.font_size))
    
    def zoom_out(self):
        """Decrease font size"""
        if self.font_size > 6:
            self.font_size -= 1
            self.text_area.config(font=('Consolas', self.font_size))
            self.line_numbers.config(font=('Consolas', self.font_size))
    
    def reset_zoom(self):
        """Reset font size"""
        self.font_size = 12
        self.text_area.config(font=('Consolas', self.font_size))
        self.line_numbers.config(font=('Consolas', self.font_size))
    
    def change_theme(self, theme):
        """Change editor theme"""
        self.theme = theme
        colors = self.syntax_colors[theme]
        self.text_area.config(bg=colors['bg'], fg=colors['fg'])
        self.configure_tags()
        self.syntax_highlight()
    
    def undo(self):
        """Undo action"""
        try:
            self.text_area.edit_undo()
        except:
            pass
    
    def redo(self):
        """Redo action"""
        try:
            self.text_area.edit_redo()
        except:
            pass
    
    def cut(self):
        """Cut selected text"""
        self.text_area.event_generate("<<Cut>>")
    
    def copy(self):
        """Copy selected text"""
        self.text_area.event_generate("<<Copy>>")
    
    def paste(self):
        """Paste text"""
        self.text_area.event_generate("<<Paste>>")
        self.on_text_change()
    
    def show_about(self):
        """Show about dialog"""
        about_text = """✨ CodeCraft Pro ✨
        
A Modern Code Editor for Termux

Version: 2.0.0
Created with Python & Tkinter

Features:
• Syntax highlighting
• Multiple themes
• File management
• Statistics tracking
• Find & Replace
• Undo/Redo
• Zoom controls

Perfect for coding on the go!"""
        
        messagebox.showinfo("About CodeCraft Pro", about_text)
    
    def show_shortcuts(self):
        """Show keyboard shortcuts"""
        shortcuts = """⌨️ Keyboard Shortcuts:

Ctrl+N - New File
Ctrl+O - Open File
Ctrl+S - Save File
Ctrl+Shift+S - Save As
Ctrl+Q - Exit

Ctrl+Z - Undo
Ctrl+Y - Redo
Ctrl+X - Cut
Ctrl+C - Copy
Ctrl+V - Paste

Ctrl+F - Find
Ctrl+H - Replace

Ctrl++ - Zoom In
Ctrl+- - Zoom Out
Ctrl+0 - Reset Zoom"""
        
        messagebox.showinfo("Keyboard Shortcuts", shortcuts)
    
    def exit_editor(self):
        """Exit the editor"""
        if self.modified:
            response = messagebox.askyesnocancel("Save Changes?",
                                                "Do you want to save changes before exiting?")
            if response is True:
                self.save_file()
                self.root.quit()
            elif response is False:
                self.root.quit()
        else:
            self.root.quit()

if __name__ == "__main__":
    root = tk.Tk()
    app = ModernCodeEditor(root)
    root.mainloop()
