import h5py
import numpy as np
import pandas as pd

# ---------- HDF5 Dataset Structure ----------
def get_dataset_structure(file_path):
    """
    Return a dictionary of all groups/datasets in an HDF5 file.
    Format: {name: "Group" / "Dataset"}
    """
    structure = {}
    with h5py.File(file_path, "r") as f:
        def explore(name, obj):
            obj_type = "Group" if isinstance(obj, h5py.Group) else "Dataset"
            structure[name] = obj_type
        f.visititems(explore)
    return structure

# ---------- Load Dataset ----------
def load_dataset(file_path, dataset_name):
    """Load a dataset from HDF5 as a NumPy array"""
    with h5py.File(file_path, "r") as f:
        if dataset_name in f:
            data = f[dataset_name][()]
            return data
        else:
            raise KeyError(f"Dataset '{dataset_name}' not found in {file_path}")

# ---------- Create Dataset ----------
def create_dataset(file_path, dataset_name, data, overwrite=False):
    """
    Create a new dataset in HDF5.
    data: numpy array or list
    overwrite: if True, replaces existing dataset
    """
    with h5py.File(file_path, "a") as f:
        if dataset_name in f:
            if overwrite:
                del f[dataset_name]
            else:
                raise ValueError(f"Dataset '{dataset_name}' already exists.")
        f.create_dataset(dataset_name, data=data)

# ---------- Update Dataset ----------
def update_dataset(file_path, dataset_name, new_data):
    """Replace the values of an existing dataset"""
    with h5py.File(file_path, "a") as f:
        if dataset_name not in f:
            raise KeyError(f"Dataset '{dataset_name}' not found.")
        del f[dataset_name]
        f.create_dataset(dataset_name, data=new_data)

# ---------- Delete Dataset ----------
def delete_dataset(file_path, dataset_name):
    """Delete a dataset or group from HDF5 file"""
    with h5py.File(file_path, "a") as f:
        if dataset_name in f:
            del f[dataset_name]
        else:
            raise KeyError(f"Dataset '{dataset_name}' not found.")

# ---------- Import from CSV ----------
def import_csv_to_hdf5(file_path, dataset_name, csv_file, overwrite=False):
    """Import CSV file as a dataset"""
    data = pd.read_csv(csv_file).values
    create_dataset(file_path, dataset_name, data, overwrite=overwrite)

# ---------- Export to CSV ----------
def export_dataset_to_csv(file_path, dataset_name, csv_file):
    """
    Export HDF5 dataset to CSV robustly.
    Works for numeric, string, or mixed data.
    """
    data = load_dataset(file_path, dataset_name)
    
    # Convert structured or non-numeric arrays to DataFrame
    if isinstance(data, np.ndarray):
        if data.ndim == 1:
            data = data.reshape(-1, 1)
        df = pd.DataFrame(data)
    else:
        # fallback if not a NumPy array
        df = pd.DataFrame(list(data))
    
    df.to_csv(csv_file, index=False)
