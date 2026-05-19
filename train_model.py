import os
import json
from collections import Counter
import tensorflow as tf
from tensorflow import keras
from keras.preprocessing.image import ImageDataGenerator
import numpy as np

# ----- ĐƯỜNG DẪN DATASET -----
dataset_dir = r"C:\Users\Admin\Desktop\JavaScript\DoAnChuyenNganh\dataset-resized"
output_h5 = "waste_model_best.h5"
output_tflite = "waste_model.tflite"
classes_json = "classes.json"

# ----- PREPROCESS & AUGMENT -----
preproc = keras.applications.mobilenet_v2.preprocess_input

train_datagen = ImageDataGenerator(
    preprocessing_function=preproc,
    rotation_range=25,
    width_shift_range=0.15,
    height_shift_range=0.15,
    shear_range=0.1,
    zoom_range=0.15,
    horizontal_flip=True,
    brightness_range=(0.8, 1.3),
    validation_split=0.2
)

val_datagen = ImageDataGenerator(
    preprocessing_function=preproc,
    validation_split=0.2
)

IMG_SIZE = (224, 224)
BATCH = 32

train_data = train_datagen.flow_from_directory(
    dataset_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH,
    class_mode='categorical',
    subset='training',
    shuffle=True
)

val_data = val_datagen.flow_from_directory(
    dataset_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH,
    class_mode='categorical',
    subset='validation',
    shuffle=False
)

# ----- TỰ ĐỘNG GHI NHÃN CLASS -----
idx_to_class = {v: k for k, v in train_data.class_indices.items()}
classes_list = [idx_to_class[i] for i in range(len(idx_to_class))]
with open(classes_json, "w", encoding="utf-8") as f:
    json.dump(classes_list, f, ensure_ascii=False, indent=2)

print(f"📦 Classes ({len(classes_list)}):", classes_list)
print(f"🖼️ Train: {train_data.samples}, Validation: {val_data.samples}")

# ----- CLASS WEIGHT CHỐNG LỆCH -----
counts = Counter(train_data.classes)
total = sum(counts.values())
num_classes = len(counts)
class_weight = {int(cls): total / (num_classes * cnt) for cls, cnt in counts.items()}
print("⚖️ Class weights:", class_weight)

# ----- BUILD MODEL -----
base_model = keras.applications.MobileNetV2(
    input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3),
    include_top=False,
    weights='imagenet'
)
base_model.trainable = True
for layer in base_model.layers[:-40]:
    layer.trainable = False

model = keras.Sequential([
    base_model,
    keras.layers.GlobalAveragePooling2D(),
    keras.layers.Dense(256, activation='relu'),
    keras.layers.Dropout(0.4),
    keras.layers.Dense(num_classes, activation='softmax')
])

opt = keras.optimizers.Adam(learning_rate=1e-4)
model.compile(optimizer=opt, loss='categorical_crossentropy', metrics=['accuracy'])

# ----- CALLBACKS -----
callbacks = [
    keras.callbacks.ModelCheckpoint(output_h5, monitor='val_accuracy', save_best_only=True, verbose=1),
    keras.callbacks.EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True, verbose=1),
    keras.callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=2, verbose=1)
]

# ----- TRAIN -----
epochs = 25
history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=epochs,
    class_weight=class_weight,
    callbacks=callbacks
)

# ----- SAVE BEST MODEL -----
if os.path.exists(output_h5):
    model = keras.models.load_model(output_h5)
    print("✅ Loaded best model from", output_h5)

model.save("waste_model.h5")
converter = tf.lite.TFLiteConverter.from_keras_model(model)
tflite_model = converter.convert()
with open(output_tflite, "wb") as f:
    f.write(tflite_model)

print("\n🎉 DONE! Saved:")
print(" - waste_model.h5")
print(" - waste_model.tflite")
print(" - classes.json")