#!/usr/bin/env python3
import tkinter as tk
from tkinter import font, messagebox
from math import sqrt, pi, e
import datetime
import sys
import os

class ModernCalculator:
    def __init__(self, root):
        self.root = root
        self.root.title("Calculator Pro 2026")
        self.root.geometry("380x600")
        self.root.resizable(True, True)
        self.root.minsize(350, 550)
        
        # Set window icon if available
        try:
            if os.path.exists("assets/icon.png"):
                icon = tk.PhotoImage(file="assets/icon.png")
                self.root.iconphoto(True, icon)
        except:
            pass
        
        # Color scheme
        self.colors = {
            'bg': '#1a1a2e',
            'display_bg': '#16213e',
            'btn_number': '#0f3460',
            'btn_operator': '#e94560',
            'btn_function': '#533483',
            'btn_memory': '#1a1a2e',
            'btn_year': '#16a085',
            'btn_special': '#e74c3c',
            'text': '#ffffff',
            'text_secondary': '#a0a0b0',
            'equal': '#27ae60',
            'hover': '#34495e',
            'menu_bg': '#2c2c54',
            'menu_fg': '#ffffff',
            'menu_active': '#40407a'
        }
        
        # Calculator state
        self.current = ""
        self.previous = ""
        self.operator = None
        self.memory = 0
        self.history = []
        self.reset_display = False
        self.clipboard = ""
        self.theme_mode = "dark"
        
        self.setup_ui()
        self.bind_keys()
        self.setup_context_menu()
    
    def setup_ui(self):
        self.root.configure(bg=self.colors['bg'])
        
        main_frame = tk.Frame(self.root, bg=self.colors['bg'])
        main_frame.pack(fill=tk.BOTH, expand=True, padx=15, pady=15)
        
        title_frame = tk.Frame(main_frame, bg=self.colors['bg'])
        title_frame.pack(fill=tk.X, pady=(0, 10))
        
        title_font = font.Font(family="Arial", size=12, weight="bold")
        title_label = tk.Label(title_frame, text="CALCULATOR PRO", 
                               font=title_font, bg=self.colors['bg'], 
                               fg=self.colors['text_secondary'])
        title_label.pack(side=tk.LEFT)
        
        year_label = tk.Label(title_frame, text="© 2026", 
                             font=("Arial", 10), bg=self.colors['bg'], 
                             fg=self.colors['btn_year'])
        year_label.pack(side=tk.RIGHT)
        
        display_frame = tk.Frame(main_frame, bg=self.colors['display_bg'], 
                                 bd=0, highlightthickness=0)
        display_frame.pack(fill=tk.X, pady=(0, 10))
        
        self.previous_var = tk.StringVar(value="")
        previous_display = tk.Label(display_frame, textvariable=self.previous_var,
                                   font=("Arial", 11), bg=self.colors['display_bg'],
                                   fg=self.colors['text_secondary'], anchor='e')
        previous_display.pack(fill=tk.X, padx=15, pady=(10, 0))
        
        self.display_var = tk.StringVar(value="0")
        display_font = font.Font(family="Courier", size=28, weight="bold")
        self.display = tk.Label(display_frame, textvariable=self.display_var,
                               font=display_font, bg=self.colors['display_bg'],
                               fg=self.colors['text'], anchor='e')
        self.display.pack(fill=tk.X, padx=15, pady=(5, 15))
        
        self.memory_var = tk.StringVar(value="")
        memory_indicator = tk.Label(display_frame, textvariable=self.memory_var,
                                   font=("Arial", 9), bg=self.colors['display_bg'],
                                   fg=self.colors['btn_year'], anchor='w')
        memory_indicator.pack(fill=tk.X, padx=15, pady=(0, 5))
        
        self.display.bind('<Button-3>', self.show_context_menu)
        previous_display.bind('<Button-3>', self.show_context_menu)
        memory_indicator.bind('<Button-3>', self.show_context_menu)
        
        btn_frame = tk.Frame(main_frame, bg=self.colors['bg'])
        btn_frame.pack(fill=tk.BOTH, expand=True)
        
        for i in range(7):
            btn_frame.grid_rowconfigure(i, weight=1)
        for i in range(4):
            btn_frame.grid_columnconfigure(i, weight=1)
        
        self.btn_font = font.Font(family="Arial", size=13, weight="bold")
        self.small_font = font.Font(family="Arial", size=10)
        
        self.create_memory_buttons(btn_frame)
        self.create_function_buttons(btn_frame)
        self.create_main_buttons(btn_frame)
    
    def setup_context_menu(self):
        self.context_menu = tk.Menu(self.root, tearoff=0,
                                   bg=self.colors['menu_bg'],
                                   fg=self.colors['menu_fg'],
                                   activebackground=self.colors['menu_active'],
                                   activeforeground=self.colors['menu_fg'],
                                   font=("Arial", 10))
        
        self.context_menu.add_command(label="📋 Copy", command=self.copy_to_clipboard)
        self.context_menu.add_command(label="📌 Paste", command=self.paste_from_clipboard)
        self.context_menu.add_command(label="✂️ Cut", command=self.cut_to_clipboard)
        self.context_menu.add_separator()
        
        memory_menu = tk.Menu(self.context_menu, tearoff=0,
                             bg=self.colors['menu_bg'],
                             fg=self.colors['menu_fg'],
                             activebackground=self.colors['menu_active'],
                             font=("Arial", 10))
        memory_menu.add_command(label="Clear Memory (MC)", command=self.memory_clear)
        memory_menu.add_command(label="Recall Memory (MR)", command=self.memory_recall)
        memory_menu.add_command(label="Add to Memory (M+)", command=self.memory_add)
        memory_menu.add_command(label="Subtract from Memory (M-)", command=self.memory_subtract)
        self.context_menu.add_cascade(label="💾 Memory", menu=memory_menu)
        self.context_menu.add_separator()
        
        self.context_menu.add_command(label="🔄 Clear Display", command=self.clear)
        self.context_menu.add_command(label="⌫ Backspace", command=self.backspace)
        self.context_menu.add_separator()
        
        self.context_menu.add_command(label="📜 Show History", command=self.show_history)
        self.context_menu.add_command(label="🗑️ Clear History", command=self.clear_history)
        self.context_menu.add_separator()
        
        theme_menu = tk.Menu(self.context_menu, tearoff=0,
                            bg=self.colors['menu_bg'],
                            fg=self.colors['menu_fg'],
                            activebackground=self.colors['menu_active'],
                            font=("Arial", 10))
        theme_menu.add_command(label="🌙 Dark Theme", command=lambda: self.change_theme("dark"))
        theme_menu.add_command(label="☀️ Light Theme", command=lambda: self.change_theme("light"))
        theme_menu.add_command(label="🌸 Pink Theme", command=lambda: self.change_theme("pink"))
        theme_menu.add_command(label="🌊 Ocean Theme", command=lambda: self.change_theme("ocean"))
        self.context_menu.add_cascade(label="🎨 Theme", menu=theme_menu)
        self.context_menu.add_separator()
        
        self.context_menu.add_command(label="🔢 Square", command=lambda: self.unary_operation('square'))
        self.context_menu.add_command(label="√ Square Root", command=lambda: self.unary_operation('sqrt'))
        self.context_menu.add_command(label="⅟ Reciprocal", command=lambda: self.unary_operation('inverse'))
        self.context_menu.add_separator()
        
        constants_menu = tk.Menu(self.context_menu, tearoff=0,
                                bg=self.colors['menu_bg'],
                                fg=self.colors['menu_fg'],
                                activebackground=self.colors['menu_active'],
                                font=("Arial", 10))
        constants_menu.add_command(label="π (Pi)", command=lambda: self.insert_constant('π'))
        constants_menu.add_command(label="e (Euler)", command=lambda: self.insert_constant('e'))
        self.context_menu.add_cascade(label="📐 Constants", menu=constants_menu)
        self.context_menu.add_separator()
        
        self.context_menu.add_command(label="ℹ️ About", command=self.show_about)
        self.context_menu.add_command(label="📅 Today's Date", command=self.insert_date)
        self.context_menu.add_separator()
        
        self.context_menu.add_command(label="❌ Exit", command=self.root.quit)
        
        self.root.bind('<Button-3>', self.show_context_menu)
    
    def show_context_menu(self, event):
        try:
            self.context_menu.tk_popup(event.x_root, event.y_root)
        finally:
            self.context_menu.grab_release()
    
    def copy_to_clipboard(self):
        if self.current:
            self.root.clipboard_clear()
            self.root.clipboard_append(self.current)
            self.root.update()
            self.show_temporary_message("Copied!")
    
    def paste_from_clipboard(self):
        try:
            clipboard_text = self.root.clipboard_get()
            filtered = ''.join(c for c in clipboard_text if c.isdigit() or c in '.-+')
            if filtered:
                self.current = filtered
                self.update_display()
        except:
            pass
    
    def cut_to_clipboard(self):
        if self.current:
            self.root.clipboard_clear()
            self.root.clipboard_append(self.current)
            self.root.update()
            self.current = ""
            self.update_display()
    
    def clear_history(self):
        self.history.clear()
        self.show_temporary_message("History cleared!")
    
    def change_theme(self, theme):
        themes = {
            'dark': {
                'bg': '#1a1a2e', 'display_bg': '#16213e', 'btn_number': '#0f3460',
                'btn_operator': '#e94560', 'btn_function': '#533483', 'btn_memory': '#1a1a2e',
                'btn_year': '#16a085', 'btn_special': '#e74c3c', 'text': '#ffffff',
                'text_secondary': '#a0a0b0', 'equal': '#27ae60', 'hover': '#34495e',
                'menu_bg': '#2c2c54', 'menu_fg': '#ffffff', 'menu_active': '#40407a'
            },
            'light': {
                'bg': '#f0f0f0', 'display_bg': '#ffffff', 'btn_number': '#e0e0e0',
                'btn_operator': '#ff6b6b', 'btn_function': '#a8a8a8', 'btn_memory': '#d0d0d0',
                'btn_year': '#2ed573', 'btn_special': '#ff4757', 'text': '#2c2c2c',
                'text_secondary': '#666666', 'equal': '#2ed573', 'hover': '#cccccc',
                'menu_bg': '#ffffff', 'menu_fg': '#2c2c2c', 'menu_active': '#e0e0e0'
            },
            'pink': {
                'bg': '#2d132c', 'display_bg': '#441744', 'btn_number': '#80145e',
                'btn_operator': '#ff6b9d', 'btn_function': '#c44569', 'btn_memory': '#2d132c',
                'btn_year': '#f8b500', 'btn_special': '#ff4757', 'text': '#ffffff',
                'text_secondary': '#dda0dd', 'equal': '#f8b500', 'hover': '#6b2a5c',
                'menu_bg': '#441744', 'menu_fg': '#ffffff', 'menu_active': '#80145e'
            },
            'ocean': {
                'bg': '#0a3d62', 'display_bg': '#0c2461', 'btn_number': '#1e3799',
                'btn_operator': '#eb2f06', 'btn_function': '#3c6382', 'btn_memory': '#0a3d62',
                'btn_year': '#78e08f', 'btn_special': '#e55039', 'text': '#ffffff',
                'text_secondary': '#82ccdd', 'equal': '#38ada9', 'hover': '#1e3799',
                'menu_bg': '#0c2461', 'menu_fg': '#ffffff', 'menu_active': '#1e3799'
            }
        }
        
        if theme in themes:
            self.colors = themes[theme]
            self.theme_mode = theme
            self.root.configure(bg=self.colors['bg'])
            self.show_temporary_message(f"{theme.capitalize()} theme applied!")
    
    def insert_constant(self, constant):
        if constant == 'π':
            self.current = str(round(pi, 10))
        elif constant == 'e':
            self.current = str(round(e, 10))
        self.update_display()
    
    def insert_date(self):
        today = datetime.date.today()
        self.current = today.strftime("%Y%m%d")
        self.update_display()
    
    def show_about(self):
        about_text = """Calculator Pro 2026
Version 2.0

A modern calculator with advanced features:
• Basic arithmetic operations
• Scientific functions
• Memory operations
• Calculation history
• Multiple themes
• Right-click context menu
• Keyboard support

Created for Termux X11
© 2026 All Rights Reserved"""
        
        messagebox.showinfo("About Calculator Pro", about_text)
    
    def show_temporary_message(self, message):
        original = self.previous_var.get()
        self.previous_var.set(message)
        self.root.after(1000, lambda: self.previous_var.set(original))
    
    def create_memory_buttons(self, parent):
        btns = [
            ('MC', 0, 0, self.memory_clear),
            ('MR', 0, 1, self.memory_recall),
            ('M+', 0, 2, self.memory_add),
            ('M-', 0, 3, self.memory_subtract),
        ]
        for text, row, col, cmd in btns:
            self.make_button(parent, text, row, col, self.colors['btn_memory'], cmd, True)
    
    def create_function_buttons(self, parent):
        btns = [
            ('√', 1, 0, lambda: self.unary_operation('sqrt')),
            ('x²', 1, 1, lambda: self.unary_operation('square')),
            ('1/x', 1, 2, lambda: self.unary_operation('inverse')),
            ('C', 1, 3, self.clear),
        ]
        for text, row, col, cmd in btns:
            color = self.colors['btn_special'] if text == 'C' else self.colors['btn_function']
            self.make_button(parent, text, row, col, color, cmd, False)
    
    def create_main_buttons(self, parent):
        buttons = [
            ('7', 2, 0, 'num'), ('8', 2, 1, 'num'), ('9', 2, 2, 'num'), ('÷', 2, 3, 'op'),
            ('4', 3, 0, 'num'), ('5', 3, 1, 'num'), ('6', 3, 2, 'num'), ('×', 3, 3, 'op'),
            ('1', 4, 0, 'num'), ('2', 4, 1, 'num'), ('3', 4, 2, 'num'), ('-', 4, 3, 'op'),
            ('0', 5, 0, 'num'), ('.', 5, 1, 'num'), ('⌫', 5, 2, 'func'), ('+', 5, 3, 'op'),
            ('H', 6, 0, 'special'), ('π', 6, 1, 'special'), ('e', 6, 2, 'special'), ('=', 6, 3, 'equal'),
        ]
        
        for text, row, col, btn_type in buttons:
            if btn_type == 'num':
                color = self.colors['btn_number']
                cmd = lambda x=text: self.number_click(x)
            elif btn_type == 'op':
                color = self.colors['btn_operator']
                cmd = lambda x=text: self.operator_click(x)
            elif btn_type == 'equal':
                color = self.colors['equal']
                cmd = self.calculate
            elif btn_type == 'func':
                color = self.colors['btn_function']
                cmd = self.backspace
            else:
                color = self.colors['btn_year']
                cmd = lambda x=text: self.special_click(x)
            
            self.make_button(parent, text, row, col, color, cmd, False)
    
    def make_button(self, parent, text, row, col, bg_color, command, small=False):
        frame = tk.Frame(parent, bg=self.colors['bg'])
        frame.grid(row=row, column=col, sticky="nsew", padx=2, pady=2)
        
        btn = tk.Button(frame, text=text, 
                       font=self.small_font if small else self.btn_font,
                       bg=bg_color, fg=self.colors['text'], bd=0,
                       activebackground=self.colors['hover'],
                       activeforeground=self.colors['text'],
                       command=command, cursor='hand2')
        btn.pack(fill=tk.BOTH, expand=True, padx=1, pady=1)
        
        btn.bind('<Button-3>', self.show_context_menu)
        
        def on_enter(e, b=btn):
            b.configure(bg=self.colors['hover'])
        
        def on_leave(e, b=btn, orig_bg=bg_color):
            b.configure(bg=orig_bg)
        
        btn.bind('<Enter>', on_enter)
        btn.bind('<Leave>', on_leave)
    
    def bind_keys(self):
        self.root.bind('<Key>', self.key_press)
        self.root.bind('<Return>', lambda e: self.calculate())
        self.root.bind('<BackSpace>', lambda e: self.backspace())
        self.root.bind('<Escape>', lambda e: self.clear())
        self.root.bind('<Control-c>', lambda e: self.copy_to_clipboard())
        self.root.bind('<Control-v>', lambda e: self.paste_from_clipboard())
        self.root.bind('<Control-x>', lambda e: self.cut_to_clipboard())
    
    def key_press(self, event):
        key = event.char
        if key.isdigit() or key == '.':
            self.number_click(key)
        elif key in '+-*/':
            op_map = {'+': '+', '-': '-', '*': '×', '/': '÷'}
            self.operator_click(op_map.get(key, key))
    
    def number_click(self, number):
        if self.reset_display:
            self.current = ""
            self.reset_display = False
        
        if number == '.' and '.' in self.current:
            return
        
        if len(self.current) >= 15:
            return
        
        self.current += number
        self.update_display()
    
    def operator_click(self, op):
        if self.current:
            if self.previous and self.operator and not self.reset_display:
                self.calculate()
            
            self.previous = self.current
            self.operator = op
            self.reset_display = True
            self.update_display(f"{self.previous} {op}")
        elif self.previous:
            self.operator = op
            self.update_display(f"{self.previous} {op}")
    
    def calculate(self, *args):
        if self.operator and self.previous and not self.reset_display and self.current:
            try:
                prev = float(self.previous)
                curr = float(self.current)
                
                if self.operator == '+':
                    result = prev + curr
                elif self.operator == '-':
                    result = prev - curr
                elif self.operator == '×':
                    result = prev * curr
                elif self.operator == '÷':
                    if curr == 0:
                        self.display_error()
                        return
                    result = prev / curr
                else:
                    return
                
                if isinstance(result, float):
                    if result.is_integer():
                        result = int(result)
                    else:
                        result = round(result, 10)
                
                calculation = f"{self.previous} {self.operator} {self.current} = {result}"
                self.history.append(calculation)
                
                self.current = str(result)
                self.previous = ""
                self.operator = None
                self.update_display()
                
            except Exception as e:
                print(f"Calculation error: {e}")
                self.display_error()
    
    def unary_operation(self, operation):
        if self.current:
            try:
                value = float(self.current)
                if operation == 'sqrt':
                    if value < 0:
                        self.display_error()
                        return
                    result = sqrt(value)
                elif operation == 'square':
                    result = value ** 2
                elif operation == 'inverse':
                    if value == 0:
                        self.display_error()
                        return
                    result = 1 / value
                else:
                    return
                
                self.current = str(round(result, 10))
                self.update_display()
            except Exception as e:
                print(f"Operation error: {e}")
                self.display_error()
    
    def special_click(self, value):
        if value == 'π':
            self.current = str(round(pi, 10))
        elif value == 'e':
            self.current = str(round(e, 10))
        elif value == 'H':
            self.show_history()
        self.update_display()
    
    def show_history(self):
        try:
            history_window = tk.Toplevel(self.root)
            history_window.title("Calculation History")
            history_window.geometry("350x400")
            history_window.configure(bg=self.colors['bg'])
            
            history_frame = tk.Frame(history_window, bg=self.colors['bg'])
            history_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
            
            scrollbar = tk.Scrollbar(history_frame)
            scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
            
            listbox = tk.Listbox(history_frame, yscrollcommand=scrollbar.set,
                                bg=self.colors['display_bg'], fg=self.colors['text'],
                                font=("Courier", 10), selectmode=tk.SINGLE)
            listbox.pack(fill=tk.BOTH, expand=True)
            scrollbar.config(command=listbox.yview)
            
            for calc in self.history[::-1]:
                listbox.insert(tk.END, calc)
            
            button_frame = tk.Frame(history_window, bg=self.colors['bg'])
            button_frame.pack(fill=tk.X, padx=10, pady=10)
            
            clear_btn = tk.Button(button_frame, text="Clear History",
                                 command=lambda: [self.history.clear(), listbox.delete(0, tk.END)],
                                 bg=self.colors['btn_special'], fg=self.colors['text'],
                                 font=self.btn_font)
            clear_btn.pack(side=tk.LEFT, padx=5)
            
            close_btn = tk.Button(button_frame, text="Close",
                                 command=history_window.destroy,
                                 bg=self.colors['btn_function'], fg=self.colors['text'],
                                 font=self.btn_font)
            close_btn.pack(side=tk.RIGHT, padx=5)
            
        except Exception as e:
            print(f"History error: {e}")
    
    def memory_clear(self):
        self.memory = 0
        self.memory_var.set("")
    
    def memory_recall(self):
        self.current = str(self.memory)
        self.update_display()
    
    def memory_add(self):
        if self.current:
            self.memory += float(self.current)
            self.memory_var.set("M")
    
    def memory_subtract(self):
        if self.current:
            self.memory -= float(self.current)
            self.memory_var.set("M")
    
    def backspace(self, *args):
        self.current = self.current[:-1]
        self.update_display()
    
    def clear(self, *args):
        self.current = ""
        self.previous = ""
        self.operator = None
        self.reset_display = False
        self.display_var.set("0")
        self.previous_var.set("")
    
    def update_display(self, text=None):
        if text:
            self.previous_var.set(text)
            self.display_var.set(self.current if self.current else "0")
        else:
            self.previous_var.set("")
            self.display_var.set(self.current if self.current else "0")
    
    def display_error(self):
        self.display_var.set("Error")
        self.current = ""
        self.previous = ""
        self.operator = None
        self.reset_display = True
        self.root.after(1500, lambda: self.display_var.set("0"))

def main():
    root = tk.Tk()
    app = ModernCalculator(root)
    root.mainloop()

if __name__ == "__main__":
    main()
