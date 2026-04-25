from flask import Flask, render_template, request, jsonify
import sys
import os

# Add algorithms folder to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'algorithms'))

from CaesarAlgorithm import CaesarCipher
from DESAlgorithm import CipherEncode
from HillCipherAlgorithm import HillCipher
from MonoalphabeticAlgorithm import MonoalphabeticCipher
from PlayFairAlgorithm import PlayFairCipher
from PolyAlphabeticVigenereAlgorithm import PolyAlphabeticVigenèreCipher
from RailFenceAlgorithm import RailFence
from RowTranspositionAlgorithm import RowTransposition
from AutoKeyAlgorithm import AutoKey

app = Flask(__name__)

# Algorithm metadata
ALGORITHMS = {
    'caesar': {
        'name': 'Caesar Cipher',
        'category': 'Substitution',
        'description': 'One of the simplest and most widely known encryption techniques. Each letter in the plaintext is shifted by a fixed number down the alphabet.',
        'origin': 'Ancient Rome',
        'year': '100 BC',
        'icon': '🔐',
        'color': '#ff6b6b',
        'has_key': True,
        'key_label': 'Shift Key (Number)',
        'key_type': 'number',
        'default_key': '3'
    },
    'monoalphabetic': {
        'name': 'Monoalphabetic Cipher',
        'category': 'Substitution',
        'description': 'A fixed substitution cipher where each letter is replaced by another letter from a shuffled alphabet. No key required.',
        'origin': 'Ancient Times',
        'year': 'Ancient',
        'icon': '🔠',
        'color': '#4ecdc4',
        'has_key': False
    },
    'playfair': {
        'name': 'Playfair Cipher',
        'category': 'Polygraphic',
        'description': 'A digraph substitution cipher that uses a 5x5 grid of letters based on a keyword. Invented by Charles Wheatstone.',
        'origin': 'United Kingdom',
        'year': '1854',
        'icon': '🔡',
        'color': '#45b7d1',
        'has_key': True,
        'key_label': 'Keyword',
        'key_type': 'text',
        'default_key': 'MONARCHY'
    },
    'hill': {
        'name': 'Hill Cipher',
        'category': 'Polygraphic',
        'description': 'A polygraphic substitution cipher based on linear algebra. Uses matrix multiplication for encryption.',
        'origin': 'United States',
        'year': '1929',
        'icon': '📐',
        'color': '#96ceb4',
        'has_key': True,
        'key_label': 'Key Matrix (e.g., GYBNQKURP)',
        'key_type': 'text',
        'default_key': 'GYBNQKURP'
    },
    'vigenere': {
        'name': 'Vigenère Cipher',
        'category': 'Polyalphabetic',
        'description': 'A polyalphabetic substitution cipher that uses a keyword to shift letters by varying amounts. Called "le chiffre indéchiffrable".',
        'origin': 'France',
        'year': '1586',
        'icon': '🗝️',
        'color': '#feca57',
        'has_key': True,
        'key_label': 'Keyword',
        'key_type': 'text',
        'default_key': 'KEY'
    },
    'autokey': {
        'name': 'AutoKey Cipher',
        'category': 'Polyalphabetic',
        'description': 'A polyalphabetic substitution cipher where the plaintext itself becomes part of the key after an initial keyword.',
        'origin': 'France',
        'year': '1586',
        'icon': '🔄',
        'color': '#ff9ff3',
        'has_key': True,
        'key_label': 'Initial Key',
        'key_type': 'text',
        'default_key': 'KEY'
    },
    'railfence': {
        'name': 'Rail Fence Cipher',
        'category': 'Transposition',
        'description': 'A transposition cipher that writes the message in a zigzag pattern along imaginary rails and reads off by rows.',
        'origin': 'Ancient Greece',
        'year': 'Ancient',
        'icon': '🚧',
        'color': '#54a0ff',
        'has_key': True,
        'key_label': 'Number of Rails',
        'key_type': 'number',
        'default_key': '3'
    },
    'rowtransposition': {
        'name': 'Row Transposition',
        'category': 'Transposition',
        'description': 'A columnar transposition cipher that rearranges columns based on a numeric or alphabetic key.',
        'origin': 'World War I',
        'year': '1914',
        'icon': '📊',
        'color': '#5f27cd',
        'has_key': True,
        'key_label': 'Key (e.g., 4312567)',
        'key_type': 'text',
        'default_key': '4312567'
    },
    'des': {
        'name': 'DES Algorithm',
        'category': 'Block Cipher',
        'description': 'Data Encryption Standard - a symmetric-key block cipher that encrypts 64-bit blocks using a 56-bit key.',
        'origin': 'United States',
        'year': '1977',
        'icon': '🛡️',
        'color': '#00d2d3',
        'has_key': True,
        'key_label': '64-bit Key (Hex or Text)',
        'key_type': 'text',
        'default_key': '133457799BBCDFF1'
    }
}

@app.route('/')
def index():
    return render_template('index.html', algorithms=ALGORITHMS)

@app.route('/algorithm/<algo_id>')
def algorithm(algo_id):
    if algo_id not in ALGORITHMS:
        return "Algorithm not found", 404
    return render_template('algorithm.html', algo_id=algo_id, algo=ALGORITHMS[algo_id], algorithms=ALGORITHMS)

@app.route('/api/cipher', methods=['POST'])
def cipher_api():
    data = request.get_json()
    algo = data.get('algorithm')
    mode = data.get('mode')
    text = data.get('text', '')
    key = data.get('key', '')
    
    try:
        if algo == 'caesar':
            result = CaesarCipher(mode=mode, UserText=text, key=int(key) if key else 3)
        elif algo == 'monoalphabetic':
            result = MonoalphabeticCipher(mode=mode, word=text)
        elif algo == 'playfair':
            result = PlayFairCipher(mode=mode, text=text, keyword=key or 'MONARCHY')
        elif algo == 'hill':
            result = HillCipher(mode=mode, text=text, key=key or 'GYBNQKURP')
        elif algo == 'vigenere':
            result = PolyAlphabeticVigenèreCipher(mode=mode, PlainText=text, KeyText=key)
        elif algo == 'autokey':
            result = AutoKey(mode=mode, PlainText=text, KeyText=key)
        elif algo == 'railfence':
            result = RailFence(mode=mode, text=text, rails=int(key) if key else 3)
        elif algo == 'rowtransposition':
            result = RowTransposition(mode=mode, text=text, keyS=key or '4312567')
        elif algo == 'des':
            result = CipherEncode(mode=mode, PlainText=text, KeyText=key or '133457799BBCDFF1')
        else:
            return jsonify({'error': 'Unknown algorithm'}), 400
        
        return jsonify({'result': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
