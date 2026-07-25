import matplotlib.pyplot as plt
import numpy as np

# ---------- Histogram ----------
def plot_histogram(data, bins=30, title="Histogram", xlabel="Value", ylabel="Frequency"):
    """
    Plot a histogram of numeric dataset.
    data: 1D or 2D numpy array (flattened if 2D)
    """
    if isinstance(data, np.ndarray):
        if data.ndim > 1:
            data = data.flatten()
        plt.figure(figsize=(8, 5))
        plt.hist(data, bins=bins, color='skyblue', edgecolor='black')
        plt.title(title)
        plt.xlabel(xlabel)
        plt.ylabel(ylabel)
        plt.grid(True, linestyle='--', alpha=0.7)
        plt.show()
    else:
        raise TypeError("Data must be a NumPy array.")

# ---------- Scatter Plot ----------
def plot_scatter(x, y, title="Scatter Plot", xlabel="X", ylabel="Y", color="blue"):
    """
    Plot a scatter plot of two arrays.
    x, y: 1D numpy arrays of same length
    """
    if len(x) != len(y):
        raise ValueError("x and y must have the same length")
    plt.figure(figsize=(8, 5))
    plt.scatter(x, y, c=color, alpha=0.7)
    plt.title(title)
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)
    plt.grid(True, linestyle='--', alpha=0.7)
    plt.show()

# ---------- Image Preview ----------
def preview_image(data, title="Image Preview", cmap='gray'):
    """
    Display an image dataset.
    data: 2D or 3D numpy array
    """
    if not isinstance(data, np.ndarray):
        raise TypeError("Data must be a NumPy array")
    plt.figure(figsize=(6, 6))
    if data.ndim == 2:
        plt.imshow(data, cmap=cmap)
    elif data.ndim == 3:
        plt.imshow(data)
    else:
        raise ValueError("Image data must be 2D or 3D array")
    plt.title(title)
    plt.axis('off')
    plt.show()
