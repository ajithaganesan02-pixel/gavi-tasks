import React, { useState, useEffect } from 'react';
import type { CategoryItem } from '../../../types/task.types';
import { Modal } from '../../../components/common/Modal';

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (cat: CategoryItem) => void;
  onUpdate?: (oldName: string, updated: CategoryItem) => void;
  categoryToEdit?: CategoryItem | null;
}

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onUpdate,
  categoryToEdit,
}) => {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [color, setColor] = useState('#3b82f6');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name);
      setDesc(categoryToEdit.description || '');
      setIcon(categoryToEdit.icon || '📁');
      setColor(categoryToEdit.color || '#3b82f6');
    } else {
      setName('');
      setDesc('');
      setIcon('📁');
      setColor('#3b82f6');
    }
  }, [categoryToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const catData: CategoryItem = {
      name: name.trim(),
      icon: icon || '📁',
      color: color || '#3b82f6',
      description: desc.trim() || 'Custom workflow workspace',
    };

    if (categoryToEdit && onUpdate) {
      onUpdate(categoryToEdit.name, catData);
    } else {
      onSubmit(catData);
    }

    setName('');
    setDesc('');
    onClose();
  };

  const emojiList = ['💼', '💻', '👤', '📚', '🛒', '🚀', '🎨', '⚡', '🔬', '🌐'];
  const colorList = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#ef4444'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={categoryToEdit ? 'Edit Category' : 'Add New Category'}
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label>Category Name *</label>
          <input
            type="text"
            className="form-control-input"
            placeholder="e.g. Design & Research"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label>Description</label>
          <textarea
            className="form-control-textarea"
            rows={2}
            placeholder="Brief scope of this category..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label
            style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}
          >
            Select Icon
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {emojiList.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setIcon(em)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md)',
                  border: icon === em ? '2px solid #2563eb' : '1px solid var(--border-color)',
                  background: icon === em ? 'rgba(37,99,235,0.1)' : 'var(--bg-card-sub)',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                }}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label
            style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}
          >
            Select Color
          </label>
          <div style={{ display: 'flex', gap: '10px' }}>
            {colorList.map((c) => (
              <div
                key={c}
                onClick={() => setColor(c)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: c,
                  cursor: 'pointer',
                  border: color === c ? '3px solid #ffffff' : 'none',
                  boxShadow: color === c ? '0 0 0 2px #2563eb' : 'none',
                }}
              />
            ))}
          </div>
        </div>

        <div
          className="modal-actions-row"
          style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}
        >
          <button
            type="button"
            className="btn-modal-cancel"
            onClick={onClose}
            style={{
              padding: '10px 20px',
              backgroundColor: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '12px',
              color: 'var(--text-muted, #475569)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
              transition: 'all 0.2s ease',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-modal-save"
            style={{
              padding: '10px 24px',
              backgroundColor: '#2563eb',
              border: 'none',
              borderRadius: '12px',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.92rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              transition: 'all 0.2s ease',
            }}
          >
            Save Category
          </button>
        </div>
      </form>
    </Modal>
  );
};
