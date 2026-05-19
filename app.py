from flask import Flask, request, jsonify 
import tensorflow as tf 
from PIL import Image 
import numpy as np

app = Flask(__name__)

model = tf.lite.Interpreter(model_path='waste_model.tflite')
model.allocate_tensors()                  


CATEGORIES = [
    'battery', 'biological', 'brown-glass', 'cardboard',
    'clothes', 'green-glass', 'metal', 'paper',
    'plastic', 'shoes', 'trash', 'white-glass'
]


INSTRUCTIONS = {
    'battery': 'Pin và ắc quy cần mang đến điểm thu hồi chất thải nguy hại.',
    'biological': 'Rác hữu cơ như thức ăn thừa, nên bỏ vào thùng ủ phân hoặc rác sinh học.',
    'brown-glass': 'Rửa sạch chai lọ thủy tinh nâu, tái chế tại điểm thu gom thủy tinh.',
    'cardboard': 'Tái chế tại thùng giấy/carton, đảm bảo sạch và khô.',
    'clothes': 'Quần áo cũ có thể quyên góp hoặc tái chế tại các điểm thu gom vải.',
    'green-glass': 'Thủy tinh xanh: rửa sạch và tái chế cùng loại.',
    'metal': 'Đặt vào thùng kim loại, tránh lẫn tạp chất.',
    'paper': 'Tái chế tại thùng giấy, không để dính dầu mỡ.',
    'plastic': 'Rửa sạch và cho vào thùng nhựa.',
    'shoes': 'Giày dép cũ có thể quyên góp hoặc xử lý tại điểm tái chế vải/da.',
    'trash': 'Không tái chế được, bỏ thùng rác chung.',
    'white-glass': 'Rửa sạch và tái chế cùng loại thủy tinh trắng.'
}

@app.route('/classify', methods=['POST'])
def classify():

    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    image_file = request.files['image'] 
    image = Image.open(image_file).resize((224, 224))
    image_array = np.array(image) / 255.0 
    image_array = np.expand_dims(image_array, axis=0).astype(np.float32)
    
    input_details = model.get_input_details()
    output_details = model.get_output_details()
    model.set_tensor(input_details[0]['index'], image_array)
    model.invoke()
    predictions = model.get_tensor(output_details[0]['index'])
    category_index = np.argmax(predictions[0])
    category = CATEGORIES[category_index] 

    return jsonify({
        'category': category,
        'instructions': INSTRUCTIONS[category]
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)