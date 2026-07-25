from tensorflow import keras
from tensorflow.keras.utils import plot_model
import numpy as np

# ---------- Load Keras Model ----------
def load_keras_model(file_path):
    """
    Load a Keras model from .h5 or .keras file.
    Returns a Keras model object.
    """
    model = keras.models.load_model(file_path)
    return model

# ---------- Get Model Summary ----------
def get_model_summary(model):
    """
    Return model summary as a string.
    """
    import io, sys
    stream = io.StringIO()
    sys.stdout = stream
    model.summary()
    sys.stdout = sys.__stdout__
    summary_text = stream.getvalue()
    return summary_text

# ---------- Get Layer Info ----------
def get_layer_info(model):
    """
    Return list of dictionaries with layer details:
    name, type, output shape, number of parameters.
    """
    info = []
    for layer in model.layers:
        info.append({
            "name": layer.name,
            "type": type(layer).__name__,
            "output_shape": layer.output_shape,
            "parameters": layer.count_params()
        })
    return info

# ---------- Plot Model Architecture ----------
def plot_keras_model(model, filename="model_plot.png", show_shapes=True):
    """
    Generate an architecture diagram of the Keras model.
    filename: output image file
    show_shapes: whether to display layer output shapes
    """
    plot_model(model, to_file=filename, show_shapes=show_shapes)
    return filename

# ---------- Export Weights ----------
def export_model_weights(model, prefix="layer"):
    """
    Export weights of all layers to NumPy arrays.
    Returns a dictionary: {layer_name: [weights, biases]}
    """
    weights_dict = {}
    for layer in model.layers:
        weights = layer.get_weights()
        if weights:  # only layers with weights
            weights_dict[layer.name] = weights
    return weights_dict

# ---------- Load Weights Back ----------
def load_weights_to_model(model, weights_dict):
    """
    Load a dictionary of weights back into a model.
    weights_dict format: {layer_name: [weights, biases]}
    """
    for layer in model.layers:
        if layer.name in weights_dict:
            layer.set_weights(weights_dict[layer.name])
