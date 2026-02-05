#!/usr/bin/env python3
"""
GPT Export Prep - Prepares ChatGPT export for AI analysis.

Just parses and organizes. The AI does the actual analysis.

Usage:
    python prep_for_analysis.py /path/to/conversations.json
    python prep_for_analysis.py /path/to/export-folder/
"""

import json
import os
import sys
from datetime import datetime
from pathlib import Path

def load_conversations(path: str) -> list:
    """Load conversations from JSON file or folder."""
    path = Path(path)
    
    if path.is_file() and path.suffix == '.json':
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            if isinstance(data, list):
                return data
            elif isinstance(data, dict) and 'conversations' in data:
                return data['conversations']
            return [data]
    
    elif path.is_dir():
        conv_file = path / 'conversations.json'
        if conv_file.exists():
            return load_conversations(str(conv_file))
        
        conversations = []
        for json_file in path.glob('*.json'):
            try:
                conversations.extend(load_conversations(str(json_file)))
            except:
                pass
        return conversations
    
    raise ValueError(f"Cannot load from {path}")


def extract_conversation_text(conv: dict) -> dict:
    """Extract readable text from a conversation."""
    
    title = conv.get('title', 'Untitled')
    create_time = conv.get('create_time')
    
    if create_time and isinstance(create_time, (int, float)):
        date_str = datetime.fromtimestamp(create_time).strftime('%Y-%m-%d')
    else:
        date_str = 'unknown'
    
    messages = []
    
    # Handle 'mapping' format (newer exports)
    mapping = conv.get('mapping', {})
    if mapping:
        sorted_nodes = sorted(
            [(k, v) for k, v in mapping.items() if v.get('message')],
            key=lambda x: x[1].get('message', {}).get('create_time', 0) or 0
        )
        
        for _, node in sorted_nodes:
            msg = node.get('message', {})
            role = msg.get('author', {}).get('role', 'unknown')
            content = msg.get('content', {})
            
            if isinstance(content, dict):
                parts = content.get('parts', [])
                text = '\n'.join(str(p) for p in parts if isinstance(p, str))
            else:
                text = str(content)
            
            if text.strip() and role in ['user', 'assistant']:
                messages.append({
                    'role': 'USER' if role == 'user' else 'GPT',
                    'text': text
                })
    
    # Handle 'messages' format (older exports)
    elif 'messages' in conv:
        for msg in conv['messages']:
            role = msg.get('role') or msg.get('author', 'unknown')
            content = msg.get('content', '')
            
            if isinstance(content, str) and content.strip():
                messages.append({
                    'role': 'USER' if role == 'user' else 'GPT',
                    'text': content
                })
    
    return {
        'title': title,
        'date': date_str,
        'message_count': len(messages),
        'messages': messages
    }


def format_for_reading(conv_data: dict, include_gpt: bool = False) -> str:
    """Format conversation for AI to read."""
    
    lines = [
        f"## {conv_data['title']}",
        f"Date: {conv_data['date']}",
        f"Messages: {conv_data['message_count']}",
        ""
    ]
    
    for msg in conv_data['messages']:
        if msg['role'] == 'USER' or include_gpt:
            # Truncate very long messages
            text = msg['text']
            if len(text) > 2000:
                text = text[:2000] + "... [truncated]"
            lines.append(f"**{msg['role']}:** {text}")
            lines.append("")
    
    return '\n'.join(lines)


def main():
    if len(sys.argv) < 2:
        print("Usage: python prep_for_analysis.py /path/to/conversations.json")
        sys.exit(1)
    
    input_path = sys.argv[1]
    output_dir = Path('./gpt-analysis-prep')
    output_dir.mkdir(exist_ok=True)
    
    print(f"Loading from {input_path}...")
    conversations = load_conversations(input_path)
    print(f"Found {len(conversations)} conversations")
    
    # Sort by date (newest first)
    def get_time(c):
        t = c.get('create_time', 0)
        return t if isinstance(t, (int, float)) else 0
    
    conversations.sort(key=get_time, reverse=True)
    
    # Process all conversations
    all_data = []
    for conv in conversations:
        data = extract_conversation_text(conv)
        if data['message_count'] > 0:
            all_data.append(data)
    
    print(f"Processed {len(all_data)} conversations with content")
    
    # Create chunks for AI analysis (20 conversations per chunk)
    chunk_size = 20
    chunks_dir = output_dir / 'chunks'
    chunks_dir.mkdir(exist_ok=True)
    
    for i in range(0, len(all_data), chunk_size):
        chunk = all_data[i:i + chunk_size]
        chunk_num = (i // chunk_size) + 1
        
        # Create readable markdown
        md_content = [
            f"# GPT Conversations - Chunk {chunk_num}",
            f"Conversations {i+1} to {min(i+chunk_size, len(all_data))} of {len(all_data)}",
            "",
            "---",
            ""
        ]
        
        for conv_data in chunk:
            md_content.append(format_for_reading(conv_data, include_gpt=False))
            md_content.append("---")
            md_content.append("")
        
        chunk_file = chunks_dir / f'chunk-{chunk_num:03d}.md'
        with open(chunk_file, 'w', encoding='utf-8') as f:
            f.write('\n'.join(md_content))
    
    total_chunks = (len(all_data) + chunk_size - 1) // chunk_size
    
    # Create summary file
    summary = {
        'total_conversations': len(all_data),
        'total_chunks': total_chunks,
        'chunk_size': chunk_size,
        'date_range': {
            'newest': all_data[0]['date'] if all_data else None,
            'oldest': all_data[-1]['date'] if all_data else None
        },
        'titles': [d['title'] for d in all_data]
    }
    
    with open(output_dir / 'summary.json', 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    
    # Create a titles-only file for quick scan
    with open(output_dir / 'all-titles.txt', 'w', encoding='utf-8') as f:
        for i, d in enumerate(all_data, 1):
            f.write(f"{i}. [{d['date']}] {d['title']}\n")
    
    print(f"\nDone! Output in {output_dir}/")
    print(f"  - {total_chunks} chunks ready for AI analysis")
    print(f"  - summary.json: metadata")
    print(f"  - all-titles.txt: quick scan of all conversations")
    print(f"\nNext: AI reads chunks/chunk-001.md through chunk-{total_chunks:03d}.md")


if __name__ == '__main__':
    main()
