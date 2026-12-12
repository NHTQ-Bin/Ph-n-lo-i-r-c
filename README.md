# Smart Waste Classification App (Phân loại rác)

An end-to-end AI-powered waste classification system consisting of a **MobileNetV2** deep learning model (exported to **TensorFlow Lite**), a **Flask** inference API, and a cross-platform **React Native (Expo)** mobile application that classifies waste from photos and provides disposal/recycling instructions.

## Key Features

- **12-Class Waste Recognition:** Classifies waste into `battery`, `biological`, `brown-glass`, `cardboard`, `clothes`, `green-glass`, `metal`, `paper`, `plastic`, `shoes`, `trash`, and `white-glass`.
- **Lightweight TFLite Inference:** Trains a fine-tuned MobileNetV2 model and converts it to `waste_model.tflite` for fast, low-footprint inference via `tf.lite.Interpreter`.
- **Mobile Camera & Gallery Upload:** Users can capture a photo or pick an image from their device gallery (`expo-image-picker`), view animated results, and read Vietnamese recycling/disposal guidance.
- **Class Imbalance Handling & Augmentation:** Uses `ImageDataGenerator` augmentation, automatic class weights, `ModelCheckpoint`, `EarlyStopping`, and `ReduceLROnPlateau` during training.

## Tech Stack

- **Machine Learning:** Python, TensorFlow / Keras, MobileNetV2, TensorFlow Lite, NumPy, Pillow
- **Backend API:** Flask
- **Mobile App:** React Native, Expo (SDK 54), Expo Router, React Native Paper, Expo Image Picker

## Project Structure

```text
├── app.py                  # Flask API server (/classify endpoint using TFLite)
├── train_model.py          # MobileNetV2 training script & TFLite converter
├── classes.json            # Ordered list of 12 waste classes
├── waste_model.h5          # Trained Keras model
├── waste_model_best.h5     # Best checkpoint during training
├── waste_model.tflite      # Converted TensorFlow Lite model
├── dataset-resized/        # Training/validation image dataset (12 folders)
└── my-app/                 # React Native (Expo) mobile application
    ├── app/
    │   ├── index.js        # Main camera/gallery & classification screen
    │   ├── _layout.tsx     # Expo Router layout
    │   └── modal.tsx
    └── package.json
```

## Getting Started

### 1. Run the Flask Backend

Make sure Python 3.9+ is installed, then install the required packages:

```bash
pip install flask tensorflow pillow numpy
python app.py
```

The API server runs on `http://0.0.0.0:5000` and exposes:

- `POST /classify` — accepts `multipart/form-data` with an `image` field and returns:
  ```json
  {
    "category": "plastic",
    "instructions": "Rửa sạch và cho vào thùng nhựa."
  }
  ```

### 2. Run the Mobile App (`my-app`)

> Note: Update the backend server URL inside `my-app/app/index.js` (`classifyImage`) to point to your machine's local IP address before testing on a physical device.

```bash
cd my-app
npm install
npx expo start
```

### 3. Retrain the Model (Optional)

Update `dataset_dir` in `train_model.py` if needed, then run:

```bash
python train_model.py
```

This trains MobileNetV2 (fine-tuning the top 40 layers) on `224x224` images with an 80/20 train-validation split and exports `waste_model.h5`, `waste_model.tflite`, and `classes.json`.
