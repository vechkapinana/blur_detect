import unittest
import tensorflow as tf
from unittest import mock
import os
import shutil
import zipfile
import numpy as np


class TestModelLoading(unittest.TestCase):
    def test_model_loads(self):
        model = tf.keras.models.load_model("../model/bokeh_blurry_classifier_video.h5", compile=False)
        self.assertIsNotNone(model)
        self.assertTrue(hasattr(model, 'predict'))
