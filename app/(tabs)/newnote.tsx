import { SafeAreaView, StyleSheet, TouchableOpacity, TextInput, View, Platform, Text, Modal, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import storage from '@/utils/storage';

const DEFAULT_CATEGORIES = ['Work', 'School'];
const CUSTOM_CATEGORIES_KEY = 'custom-categories';

export default function TabTwoScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [category, setCategory] = useState<string | undefined>(undefined); // undefined = "Blank"

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addingNew, setAddingNew] = useState(false);
  const [newCategoryText, setNewCategoryText] = useState('');

  useEffect(() => {
    const loadCustomCategories = async () => {
      try {
        const stored = await storage.getItem(CUSTOM_CATEGORIES_KEY);
        if (stored) {
          setCustomCategories(JSON.parse(stored));
        }
      } catch (error) {
        console.error("Failed to load custom categories:", error);
      }
    };

    loadCustomCategories();
  }, []);

  const categories = [...DEFAULT_CATEGORIES, ...customCategories];

  const storeNote = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Please enter both a title and content.");
      return;
    }

    try {
      await storage.setItem(
        `note-${Date.now()}`,
        JSON.stringify({ title, content, category })
      );

      alert('Note saved successfully!');

      setTitle('');
      setContent('');
      setCategory(undefined);
      router.replace('/');
    } catch (error) {
      console.error("Failed to save note:", error);
      alert("Oops! Something went wrong while saving.");
    }
  };

  const selectCategory = (cat: string | undefined) => {
    setCategory(cat);
    setDropdownOpen(false);
    setAddingNew(false);
    setNewCategoryText('');
  };

  const confirmNewCategory = async () => {
    const trimmed = newCategoryText.trim();
    if (!trimmed) {
      setAddingNew(false);
      return;
    }

    if (!categories.includes(trimmed)) {
      const updated = [...customCategories, trimmed];
      setCustomCategories(updated);

      try {
        await storage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save new category:", error);
      }
    }

    selectCategory(trimmed);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TextInput 
          style={styles.title} 
          placeholder="Note Title" 
          placeholderTextColor="#888"
          underlineColorAndroid="transparent"
          value={title}
          onChangeText={(text) => setTitle(text)}
        />

        <TouchableOpacity
          style={styles.dropdownTrigger}
          activeOpacity={0.7}
          onPress={() => setDropdownOpen(true)}
        >
          <Text style={styles.dropdownTriggerText}>
            {category ?? 'Blank'}
          </Text>
          <Text style={styles.dropdownChevron}>▾</Text>
        </TouchableOpacity>

        <TextInput 
          style={styles.textarea} 
          multiline={true} 
          placeholder="Write your note here..." 
          placeholderTextColor="#888"
          underlineColorAndroid="transparent"
          value={content}
          onChangeText={(text) => setContent(text)}
        />
        
        <TouchableOpacity
          onPress={storeNote}
          style={styles.saveButton}
          activeOpacity={0.7}
        >
          <Text style={styles.saveButtonText}>Save Note</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownOpen(false)}
        >
          <View style={styles.dropdownMenu} onStartShouldSetResponder={() => true}>
            <FlatList
              data={['Blank', ...categories]}
              keyExtractor={(item) => item}
              style={{ maxHeight: 260 }}
              renderItem={({ item }) => {
                const isSelected = (item === 'Blank' && category === undefined) || item === category;
                return (
                  <TouchableOpacity
                    style={styles.dropdownItem}
                    onPress={() => selectCategory(item === 'Blank' ? undefined : item)}
                  >
                    <Text style={[styles.dropdownItemText, isSelected && styles.dropdownItemTextSelected]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <View style={styles.dropdownDivider} />

            {addingNew ? (
              <View style={styles.addNewRow}>
                <TextInput
                  style={styles.addNewInput}
                  placeholder="New category name"
                  placeholderTextColor="#888"
                  value={newCategoryText}
                  onChangeText={setNewCategoryText}
                  autoFocus
                  onSubmitEditing={confirmNewCategory}
                  returnKeyType="done"
                />
                <TouchableOpacity onPress={confirmNewCategory} style={styles.addNewConfirm}>
                  <Text style={styles.addNewConfirmText}>Add</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.dropdownItem} onPress={() => setAddingNew(true)}>
                <Text style={styles.addNewLabel}>+ New Category</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    paddingBottom: 5,
    ...Platform.select({
      web: { outlineStyle: 'none' },
    }),
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownTriggerText: {
    color: '#e1e1e1',
    fontSize: 15,
    fontWeight: '600',
  },
  dropdownChevron: {
    color: '#888',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownMenu: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
    paddingVertical: 6,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownItemText: {
    color: '#ccc',
    fontSize: 15,
  },
  dropdownItemTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 4,
  },
  addNewLabel: {
    color: '#7ab8ff',
    fontSize: 15,
    fontWeight: '600',
  },
  addNewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  addNewInput: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#555',
    paddingVertical: 4,
    ...Platform.select({
      web: { outlineStyle: 'none' },
    }),
  },
  addNewConfirm: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  addNewConfirmText: {
    color: '#7ab8ff',
    fontWeight: '700',
  },
  textarea: {
    flex: 1,
    maxHeight: 500,
    borderWidth: 2,
    borderColor: '#444',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#fff',
    textAlignVertical: 'top',
    ...Platform.select({
      web: { outlineStyle: 'none' },
    }),
  },
  saveButton: {
    backgroundColor: '#242424',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 200,
  },
  saveButtonText: {
    color: '#e1e1e1',
    fontWeight: '600',
    fontSize: 16,
  }
});