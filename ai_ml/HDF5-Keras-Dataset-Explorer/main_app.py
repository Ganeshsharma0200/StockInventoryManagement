import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import numpy as np

from dataset_module import (
    get_dataset_structure, load_dataset,
    create_dataset, update_dataset, delete_dataset,
    import_csv_to_hdf5, export_dataset_to_csv
)
from keras_module import load_keras_model, get_model_summary, plot_keras_model
from viz_module import plot_histogram, plot_scatter, preview_image
from export_module import export_to_csv, export_to_excel, export_to_npy
from file_module import add_recent_file, get_recent_files, load_session, save_session
from utils import show_info, show_warning, show_error

# ---------- Main Application ----------
class AdvancedHDF5KerasApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Advanced HDF5 & Keras Explorer")
        self.geometry("1000x650")

        # Load previous session
        load_session()

        # Create Tabs
        self.tab_control = ttk.Notebook(self)
        self.dataset_tab = ttk.Frame(self.tab_control)
        self.model_tab = ttk.Frame(self.tab_control)
        self.tab_control.add(self.dataset_tab, text="Datasets")
        self.tab_control.add(self.model_tab, text="Keras Models")
        self.tab_control.pack(expand=1, fill="both")

        # Initialize tabs
        self.init_dataset_tab()
        self.init_model_tab()

        # Close event to save session
        self.protocol("WM_DELETE_WINDOW", self.on_close)

    # ---------- Dataset Tab ----------
    def init_dataset_tab(self):
        # Left frame: file structure & buttons
        self.left_frame = ttk.Frame(self.dataset_tab, width=300)
        self.left_frame.pack(side="left", fill="y", padx=5, pady=5)

        open_btn = ttk.Button(self.left_frame, text="📂 Open HDF5 File", command=self.open_hdf5_file)
        open_btn.pack(pady=5, fill="x")
        export_btn = ttk.Button(self.left_frame, text="💾 Export Dataset", command=self.export_dataset)
        export_btn.pack(pady=5, fill="x")
        import_btn = ttk.Button(self.left_frame, text="📥 Import CSV", command=self.import_csv)
        import_btn.pack(pady=5, fill="x")
        delete_btn = ttk.Button(self.left_frame, text="🗑 Delete Dataset", command=self.delete_dataset)
        delete_btn.pack(pady=5, fill="x")

        # Treeview for dataset structure
        self.tree = ttk.Treeview(self.left_frame, columns=("Type",), show="tree headings")
        self.tree.heading("#0", text="Name")
        self.tree.heading("Type", text="Type")
        self.tree.pack(fill="y", expand=True)
        self.tree.bind("<Double-1>", self.preview_dataset)

        # Right frame: dataset preview & visualization
        self.right_frame = ttk.Frame(self.dataset_tab)
        self.right_frame.pack(side="right", fill="both", expand=True, padx=5, pady=5)
        self.dataset_text = tk.Text(self.right_frame, wrap="none")
        self.dataset_text.pack(fill="both", expand=True)

    # ---------- Model Tab ----------
    def init_model_tab(self):
        open_model_btn = ttk.Button(self.model_tab, text="🤖 Open Keras Model (.h5/.keras)", command=self.open_model_file)
        open_model_btn.pack(pady=5, fill="x")

        self.model_summary_text = tk.Text(self.model_tab, wrap="none")
        self.model_summary_text.pack(fill="both", expand=True)

    # ---------- Dataset Functions ----------
    def open_hdf5_file(self):
        self.hdf5_path = filedialog.askopenfilename(filetypes=[("HDF5 files", "*.h5")])
        if self.hdf5_path:
            add_recent_file(self.hdf5_path)
            self.load_tree_structure()

    def load_tree_structure(self):
        self.tree.delete(*self.tree.get_children())
        structure = get_dataset_structure(self.hdf5_path)
        for name, obj_type in structure.items():
            self.tree.insert("", "end", text=name, values=[obj_type])

    def preview_dataset(self, event=None):
        selected = self.tree.focus()
        if not selected: return
        dataset_name = self.tree.item(selected, "text")
        try:
            data = load_dataset(self.hdf5_path, dataset_name)
            self.dataset_text.delete("1.0", tk.END)
            self.dataset_text.insert(tk.END, f"Dataset: {dataset_name}\nShape: {data.shape}\nDtype: {data.dtype}\n\nPreview (first 10 rows):\n{data[:10]}")
        except Exception as e:
            show_error("Error", str(e))

    def export_dataset(self):
        selected = self.tree.focus()
        if not selected:
            show_warning("Warning", "Select a dataset first!")
            return
        dataset_name = self.tree.item(selected, "text")
        file_path = filedialog.asksaveasfilename(
            defaultextension=".csv", 
            filetypes=[("CSV files", "*.csv")]
        )
        if file_path:
            try:
                export_dataset_to_csv(self.hdf5_path, dataset_name, file_path)
                show_info("Success", f"Dataset '{dataset_name}' exported to {file_path}")
            except Exception as e:
                show_error("Error", f"Failed to export dataset:\n{e}")


    def import_csv(self):
        csv_file = filedialog.askopenfilename(filetypes=[("CSV files","*.csv")])
        if not csv_file: return
        dataset_name = tk.simpledialog.askstring("Dataset Name", "Enter new dataset name:")
        if not dataset_name: return
        try:
            import_csv_to_hdf5(self.hdf5_path, dataset_name, csv_file, overwrite=True)
            self.load_tree_structure()
            show_info("Success", f"CSV imported as dataset '{dataset_name}'")
        except Exception as e:
            show_error("Error", str(e))

    def delete_dataset(self):
        selected = self.tree.focus()
        if not selected: return
        dataset_name = self.tree.item(selected, "text")
        if tk.messagebox.askyesno("Confirm", f"Delete dataset '{dataset_name}'?"):
            try:
                delete_dataset(self.hdf5_path, dataset_name)
                self.load_tree_structure()
                show_info("Deleted", f"Dataset '{dataset_name}' deleted")
            except Exception as e:
                show_error("Error", str(e))

    # ---------- Model Functions ----------
    def open_model_file(self):
        model_path = filedialog.askopenfilename(filetypes=[("Keras Models","*.h5 *.keras")])
        if not model_path: return
        add_recent_file(model_path)
        try:
            model = load_keras_model(model_path)
            summary = get_model_summary(model)
            self.model_summary_text.delete("1.0", tk.END)
            self.model_summary_text.insert(tk.END, summary)
        except Exception as e:
            show_error("Error", str(e))

    # ---------- Close Event ----------
    def on_close(self):
        save_session()
        self.destroy()


# ---------- Run App ----------
if __name__ == "__main__":
    app = AdvancedHDF5KerasApp()
    app.mainloop()
