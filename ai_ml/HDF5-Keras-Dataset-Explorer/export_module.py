import numpy as np
import pandas as pd
import os

# ---------- Export NumPy Array to CSV ----------
def export_to_csv(data, file_path):
    """
    Export a NumPy array or list to CSV.
    """
    if isinstance(data, np.ndarray) or isinstance(data, list):
        df = pd.DataFrame(data)
        df.to_csv(file_path, index=False)
    else:
        raise TypeError("Data must be a NumPy array or a list.")

# ---------- Export NumPy Array to Excel ----------
def export_to_excel(data, file_path):
    """
    Export a NumPy array or list to Excel (.xlsx).
    """
    if isinstance(data, np.ndarray) or isinstance(data, list):
        df = pd.DataFrame(data)
        df.to_excel(file_path, index=False)
    else:
        raise TypeError("Data must be a NumPy array or a list.")

# ---------- Export NumPy Array to .npy ----------
def export_to_npy(data, file_path):
    """
    Save a NumPy array to .npy file.
    """
    if isinstance(data, np.ndarray):
        np.save(file_path, data)
    else:
        raise TypeError("Data must be a NumPy array.")

# ---------- Export Keras Model Weights ----------
def export_keras_weights(weights_dict, folder_path):
    """
    Export Keras model weights dictionary to separate .npy files.
    weights_dict format: {layer_name: [weights, biases]}
    """
    if not os.path.exists(folder_path):
        os.makedirs(folder_path)

    for layer_name, w_list in weights_dict.items():
        for i, arr in enumerate(w_list):
            file_name = os.path.join(folder_path, f"{layer_name}_weights_{i}.npy")
            np.save(file_name, arr)
