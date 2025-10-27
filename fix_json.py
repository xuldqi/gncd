#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import json
import re

def fix_json_file():
    file_path = '/Users/macmima1234/Documents/project/gainiancidian/src/data/concepts.json'
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 修复未转义的双引号
    content = content.replace('尼采：提出"上帝已死"的观点', '尼采：提出\"上帝已死\"的观点')
    
    # 验证JSON是否有效
    try:
        json.loads(content)
        print('JSON validation successful!')
    except json.JSONDecodeError as e:
        print(f'JSON validation failed: {e}')
        return False
    
    # 写回文件
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print('JSON file fixed successfully!')
    return True

if __name__ == '__main__':
    fix_json_file()