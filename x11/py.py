#!/usr/bin/env python3
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, scrolledtext
import os
import subprocess

class TermuxGUIApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Termux File Manager & Editor")
        self.root.geometry("800x600")
        
        # Current directory
        self.current_dir = os.path.expanduser("~")
        
        # Create menu bar
        self.create_menu()
        
        # Create main frames
        self.create_widgets()
        
        # Load initial files
        self.load_files()
    
    def create_menu(self):
        menubar = tk.Menu(self.root)
        self.root.config(menu=menubar)
        
        # File menu
        file_menu = tk.Menu(menubar, tearoff=0)
        menubar.add_cascade(label="File", menu=file_menu)
        file_menu.add_command(label="New File", command=self.new_file)
        file_menu.add_command(label="Open File", command=self.open_file)
        file_menu.add_command(label="Save File", command=self.save_file)
        file_menu.add_separator()
        file_menu.add_command(label="Exit", command=self.root.quit)
        
        # Help menu
        help_menu = tk.Menu(menubar, tearoff=0)
        menubar.add_cascade(label="Help", menu=help_menu)
        help_menu.add_command(label="About", command=self.show_about)
    
    def create_widgets(self):
        # Top frame for path and navigation
        top_frame = tk.Frame(self.root)
        top_frame.pack(fill=tk.X, padx=5, pady=5)
        
        # Path label and entry
        tk.Label(top_frame, text="Path:").pack(side=tk.LEFT, padx=5)
        self.path_var = tk.StringVar()
        self.path_entry = tk.Entry(top_frame, textvariable=self.path_var)
        self.path_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5)
        
        # Buttons
        tk.Button(top_frame, text="Go", command=self.change_dir).pack(side=tk.LEFT, padx=2)
        tk.Button(top_frame, text="Up", command=self.go_up).pack(side=tk.LEFT, padx=2)
        tk.Button(top_frame, text="Home", command=self.go_home).pack(side=tk.LEFT, padx=2)
        
        # Create paned window
        paned = tk.PanedWindow(self.root, orient=tk.HORIZONTAL)
        paned.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        
        # Left frame - File list
        left_frame = tk.Frame(paned)
        paned.add(left_frame, width=250)
        
        tk.Label(left_frame, text="Files & Directories", font=("Arial", 10, "bold")).pack(pady=5)
        
        # File listbox with scrollbar
        list_frame = tk.Frame(left_frame)
        list_frame.pack(fill=tk.BOTH, expand=True)
        
        scrollbar = tk.Scrollbar(list_frame)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        self.file_listbox = tk.Listbox(list_frame, yscrollcommand=scrollbar.set)
        self.file_listbox.pack(fill=tk.BOTH, expand=True)
        scrollbar.config(command=self.file_listbox.yview)
        
        self.file_listbox.bind("<Double-Button-1>", self.on_file_double_click)
        self.file_listbox.bind("<Return>", self.on_file_double_click)
        
        # Right frame - Text editor
        right_frame = tk.Frame(paned)
        paned.add(right_frame, width=500)
        
        tk.Label(right_frame, text="Editor", font=("Arial", 10, "bold")).pack(pady=5)
        
        self.text_area = scrolledtext.ScrolledText(right_frame, wrap=tk.WORD)
        self.text_area.pack(fill=tk.BOTH, expand=True)
        
        # Status bar
        self.status_var = tk.StringVar()
        self.status_var.set("Ready")
        status_bar = tk.Label(self.root, textvariable=self.status_var, relief=tk.SUNKEN, anchor=tk.W)
        status_bar.pack(side=tk.BOTTOM, fill=tk.X)
    
    def load_files(self):
        """Load files from current directory"""
        self.file_listbox.delete(0, tk.END)
        self.path_var.set(self.current_dir)
        
        try:
            files = os.listdir(self.current_dir)
            files.sort()
            
            for file in files:
                file_path = os.path.join(self.current_dir, file)
                if os.path.isdir(file_path):
                    self.file_listbox.insert(tk.END, f"📁 {file}")
                else:
                    self.file_listbox.insert(tk.END, f"📄 {file}")
            
            self.status_var.set(f"Loaded {len(files)} items from {self.current_dir}")
            
        except Exception as e:
            self.status_var.set(f"Error: {str(e)}")
    
    def change_dir(self):
        """Change to directory entered in path entry"""
        new_path = self.path_var.get()
        if os.path.isdir(new_path):
            self.current_dir = new_path
            self.load_files()
        else:
            messagebox.showerror("Error", f"Directory not found: {new_path}")
    
    def go_up(self):
        """Go to parent directory"""
        parent_dir = os.path.dirname(self.current_dir)
        if parent_dir != self.current_dir:
            self.current_dir = parent_dir
            self.load_files()
    
    def go_home(self):
        """Go to home directory"""
        self.current_dir = os.path.expanduser("~")
        self.load_files()
    
    def on_file_double_click(self, event):
        """Handle double click on file/directory"""
        selection = self.file_listbox.curselection()
        if not selection:
            return
        
        item = self.file_listbox.get(selection[0])
        # Remove emoji prefix (2 characters + space)
        item_name = item[3:]
        full_path = os.path.join(self.current_dir, item_name)
        
        if os.path.isdir(full_path):
            self.current_dir = full_path
            self.load_files()
        else:
            self.open_file_in_editor(full_path)
    
    def open_file_in_editor(self, file_path):
        """Open file in text editor"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            self.text_area.delete(1.0, tk.END)
            self.text_area.insert(1.0, content)
            self.current_file = file_path
            self.status_var.set(f"Editing: {file_path}")
        except Exception as e:
            messagebox.showerror("Error", f"Cannot open file: {str(e)}")
    
    def new_file(self):
        """Create new file"""
        self.text_area.delete(1.0, tk.END)
        self.current_file = None
        self.status_var.set("New file - Save to create")
    
    def open_file(self):
        """Open file dialog"""
        file_path = filedialog.askopenfilename(initialdir=self.current_dir)
        if file_path:
            self.open_file_in_editor(file_path)
    
    def save_file(self):
        """Save current file"""
        if not hasattr(self, 'current_file') or self.current_file is None:
            file_path = filedialog.asksaveasfilename(initialdir=self.current_dir)
            if not file_path:
                return
            self.current_file = file_path
        
        try:
            content = self.text_area.get(1.0, tk.END)
            with open(self.current_file, 'w', encoding='utf-8') as f:
                f.write(content)
            self.status_var.set(f"Saved: {self.current_file}")
            messagebox.showinfo("Success", "File saved successfully!")
        except Exception as e:
            messagebox.showerror("Error", f"Cannot save file: {str(e)}")
    
    def show_about(self):
        """Show about dialog"""
        about_text = """Termux GUI Application
        
Simple File Manager and Text Editor
Created with Python and Tkinter
Works with Termux:X11
        
Features:
• Browse files and directories
• Open text files for editing
• Create and save new files
• Navigate file system
"""
        messagebox.showinfo("About", about_text)

if __name__ == "__main__":
    root = tk.Tk()
    app = TermuxGUIApp(root)
    root.mainloop()
