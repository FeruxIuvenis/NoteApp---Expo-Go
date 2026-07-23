import { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, FlatList, View, Modal, TouchableOpacity, TextInput } from 'react-native';
import storage from '@/utils/storage';
import { Lucide } from '@react-native-vector-icons/lucide';
interface Note {
    id: string;
    title: string;
    content: string;
    category?: string;
}

export default function HomeScreen() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);

    const [askDeleteVisible, setAskDeleteVisible] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');

    const handleOpenNote = (note: Note) => {
        setSelectedNote(note);
        setModalVisible(true);
    };

    const handleCloseNote = () => {
        setModalVisible(false);
        setSelectedNote(null);
        setIsEditing(false);
    };

    // --- Start Editing Mode ---
    const handleStartEdit = () => {
        if (selectedNote) {
            setEditTitle(selectedNote.title);
            setEditContent(selectedNote.content);
            setIsEditing(true);
        }
    };

    // --- Save changes to Storage and State ---
    const handleSaveEdit = async () => {
        if (!selectedNote) return;

        const updatedNote: Note = {
            ...selectedNote,
            title: editTitle.trim() || 'Untitled',
            content: editContent,
        };

        try {
            // 1. Update local storage
            await storage.setItem(selectedNote.id, JSON.stringify({
                title: updatedNote.title,
                content: updatedNote.content,
                category: updatedNote.category,
            }));

            // 2. Update UI state
            setNotes(prevNotes =>
                prevNotes.map(note => note.id === selectedNote.id ? updatedNote : note)
            );

            // 3. Update active viewing note and exit edit mode
            setSelectedNote(updatedNote);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save edited note:", error);
        }
    };

    const askDelete = async () => {
        if (!selectedNote) return;

        setAskDeleteVisible(true);
    }

    const handleCancelDelete = () => {
        setAskDeleteVisible(false);
    }

    const handleConfirmDelete = async () => {
        if (!selectedNote) return;

        try {
            await storage.removeItem(selectedNote.id);

            // 2. Update UI state
            setNotes(prevNotes => prevNotes.filter(note => note.id !== selectedNote.id));

            setSelectedNote(null);
            setAskDeleteVisible(false);
            setModalVisible(false);
        } catch (error) {
            console.error("Failed to delete note:", error);
        }
    }

    useEffect(() => {
        async function loadNotes() {
            try {
                const keys = await storage.getAllKeys();
                const noteKeys = keys.filter(key => key.startsWith('note-'));

                const fetchedNotes = await Promise.all(
                    noteKeys.map(async (key) => {
                        const rawData = await storage.getItem(key);
                        if (rawData) {
                            const parsed = JSON.parse(rawData);
                            return {
                                id: key,
                                title: parsed.title || 'Untitled',
                                content: parsed.content || '',
                                category: parsed.category,
                            };
                        }
                        return null;
                    })
                );

                const validNotes = fetchedNotes.filter((note): note is Note => note !== null);
                validNotes.sort((a, b) => b.id.localeCompare(a.id));
                setNotes(validNotes);
            } catch (error) {
                console.error("Error loading full notes:", error);
            } finally {
                setLoading(false);
            }
        }
        loadNotes();
    }, []);

    if (loading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <Text style={styles.infoText}>Loading notes...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <FlatList
                data={notes}
                contentContainerStyle={styles.listContainer}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.noteCard}
                        onPress={() => handleOpenNote(item)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.noteTitle}>{item.title}</Text>
                        <Text style={styles.noteContent} numberOfLines={4}>
                            {item.content}
                        </Text>
                        <Text style={styles.noteCategory}>
                            {item.category}
                        </Text>
                    </TouchableOpacity>
                )}
            />

            {/* Modal Component */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={handleCloseNote}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {selectedNote && (
                            <>
                                {/* Modal Header */}
                                <View style={styles.modalHeader}>
                                    {isEditing ? (
                                        <TextInput
                                            style={[styles.modalTitle, styles.inputBorder]}
                                            value={editTitle}
                                            onChangeText={setEditTitle}
                                            placeholder="Note Title"
                                            placeholderTextColor="#777"
                                        />
                                    ) : (
                                        <Text style={styles.modalTitle}>{selectedNote.title}</Text>
                                    )}
                                    <TouchableOpacity onPress={handleCloseNote}>
                                        <Lucide name="x" size={24} color="white" />
                                    </TouchableOpacity>
                                </View>

                                {/* Modal Body */}
                                <View style={{ marginBottom: 20 }}>
                                    {isEditing ? (
                                        <TextInput
                                            style={[styles.modalBody, styles.inputBorder, styles.multilineInput]}
                                            value={editContent}
                                            onChangeText={setEditContent}
                                            multiline
                                            placeholder="Write something..."
                                            placeholderTextColor="#777"
                                        />
                                    ) : (
                                        <Text style={styles.modalBody}>{selectedNote.content}</Text>
                                    )}

                                    {/* Action Buttons Container */}
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                                        {isEditing ? (
                                            <>
                                                <TouchableOpacity onPress={handleSaveEdit} style={[styles.btn, styles.btnSave]}>
                                                    <Text style={styles.btnText}>Save</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={() => setIsEditing(false)} style={[styles.btn, styles.btnCancel]}>
                                                    <Text style={styles.btnText}>Cancel</Text>
                                                </TouchableOpacity>
                                            </>
                                        ) : (
                                            <>
                                                <TouchableOpacity onPress={askDelete} style={[styles.btn, styles.btnDelete]}>
                                                    <Text style={styles.btnText}>Delete</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={handleStartEdit} style={[styles.btn, styles.btnEdit]}>
                                                    <Text style={styles.btnText}>Edit</Text>
                                                </TouchableOpacity>
                                            </>
                                        )}
                                    </View>
                                </View>
                            </>
                        )}
                    </View>
                    <Modal
                        animationType="slide"
                        transparent={true}
                        visible={askDeleteVisible}
                        onRequestClose={handleCancelDelete}
                    >
                        <View style={styles.deleteModalOverlay}>
                            <View style={styles.deleteModalContent}>
                                <Text style={styles.modalTitle}>Confirm Delete</Text>
                                <Text style={styles.modalBody}>Are you sure you want to delete this note?</Text>
                                <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                                    <TouchableOpacity onPress={handleCancelDelete} style={[styles.btn, styles.btnCancel]}>
                                        <Text style={styles.btnText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={handleConfirmDelete} style={[styles.btn, styles.btnDelete]}>
                                        <Text style={styles.btnText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#121212',
    },
    listContainer: {
        padding: 20,
        gap: 16,
    },
    noteCard: {
        backgroundColor: '#242424',
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    noteTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    noteContent: {
        color: '#aaa',
        fontSize: 14,
        lineHeight: 20,
    },
    noteCategory: {
        color: '#888',
        fontSize: 12,
        marginTop: 8,
    },
    infoText: {
        color: '#888',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 40,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        backgroundColor: '#444',
        borderRadius: 10,
        padding: 20,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        flex: 1,
    },
    modalBody: {
        fontSize: 16,
        color: '#ddd',
        minHeight: 60,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        gap: 10,
    },
    inputBorder: {
        borderBottomWidth: 1,
        borderColor: '#666',
        paddingVertical: 4,
    },
    multilineInput: {
        textAlignVertical: 'top',
    },
    btn: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnText: {
        color: '#fff',
        fontWeight: '600',
    },
    btnDelete: { backgroundColor: '#5e1111' },
    btnEdit: { backgroundColor: '#555' },
    btnSave: { backgroundColor: '#1E6F5C', flex: 1 },
    btnCancel: { backgroundColor: '#666', flex: 1 },
    deleteModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteModalContent: {
        width: '90%',
        backgroundColor: '#444',
        borderRadius: 10,
        padding: 20,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
});