
import { create } from 'zustand';
import { produce } from 'immer';
import { db, storage, isFirebaseInitialized } from './firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, writeBatch, serverTimestamp, orderBy, Timestamp, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { resetPassword as resetPasswordAction } from '@/app/actions/user-actions';


export type StockItem = {
    id: string;
    imageUrl: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    location?: string; 
    minimumQuantity: number;
    expirationDate?: string; 
    dataAiHint?: string;
};

export type ManagementItem = {
  id: string;
  name: string;
};

export type Movement = {
    id: string;
    itemId: string;
    itemName: string;
    type: 'entry' | 'exit';
    quantity: number;
    date: string;
};

export type UserStatus = 'Active' | 'Blocked' | 'Pending Approval' | 'Rejected';

export type UserPreferences = {
    lowStockEmailAlerts: boolean;
    newsAndUpdatesEmails: boolean;
};

export type UserRole = 'Super Admin' | 'Admin' | 'User';

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  preferences?: UserPreferences;
  isTemporaryPassword?: boolean;
};

export type UserActivityLog = {
  id: string;
  timestamp: Timestamp;
  performingUserId: string;
  performingUserName: string;
  targetUserId?: string;
  targetUserName: string;
  action: string;
  details?: string;
  previousState?: {
      status?: UserStatus;
  };
  canBeUndone?: boolean;
};

export type SystemSettings = {
    logoUrl: string | null;
    menuNames: {
        stockDashboard: string;
        movements: string;
        dashboard: string;
        management: string;
        users: string;
        auditLog: string;
        systemSettings: string;
    };
    supportWhatsapp: string;
    supportEmail: string;
};

export type MovementDialogState = {
  isOpen: boolean;
  item: StockItem | null;
  type: 'entry' | 'exit' | null;
};


const initialSystemSettings: SystemSettings = {
    logoUrl: null,
    menuNames: {
        stockDashboard: 'Painel de Estoque',
        movements: 'Movimentações',
        dashboard: 'Dashboard',
        management: 'Gerenciamento',
        users: 'Usuários',
        auditLog: 'Trilha de Auditoria',
        systemSettings: 'Configurações do Sistema',
    },
    supportWhatsapp: '5521987393550',
    supportEmail: 'contato@deuteronomion.com',
};


type StoreState = {
  currentUser: User | null;
  stockItems: StockItem[];
  movements: Movement[];
  categories: ManagementItem[];
  locations: ManagementItem[];
  units: ManagementItem[];
  users: User[];
  userActivityLog: UserActivityLog[];
  systemSettings: SystemSettings;
  movementDialogState: MovementDialogState;
  
  setCurrentUser: (uid: string | null) => Promise<void>;
  fetchInitialData: () => Promise<void>;

  fetchItems: () => Promise<void>;
  addStockItem: (itemData: Omit<StockItem, 'id' | 'imageUrl' | 'quantity'>, imageFile: File | null) => Promise<void>;
  updateStockItem: (item: StockItem, imageFile: File | null) => Promise<void>;
  deleteStockItem: (id: string) => Promise<void>;
  
  fetchMovements: () => Promise<void>;
  addMovement: (movement: Omit<Movement, 'id' | 'date'>) => Promise<void>;
  checkAndNotifyLowStock: (itemId: string, exitQuantity: number) => void;
  
  fetchManagementItems: (options?: { resetCategories?: boolean, resetLocations?: boolean, resetUnits?: boolean }) => Promise<void>;
  addManagementItem: (collectionName: 'categories' | 'locations' | 'units', name: string) => Promise<boolean>;
  removeManagementItem: (collectionName: 'categories' | 'locations' | 'units', id: string) => Promise<boolean>;
  
  fetchUsers: () => Promise<void>;
  addUser: (user: Omit<User, 'id'>, performingUser: User) => Promise<void>;
  updateUser: (user: User, performingUser: User) => Promise<void>;
  updateUserProfile: (userId: string, data: { name?: string; avatarFile?: File | null }) => Promise<void>;
  updateUserPreferences: (userId: string, preferences: UserPreferences) => Promise<void>;
  deleteUser: (id: string, performingUser: User) => Promise<void>;
  approveUser: (id: string, performingUser: User) => Promise<void>;
  rejectUser: (id: string, performingUser: User) => Promise<void>;
  setTemporaryPasswordFlag: (userId: string, isTemporary: boolean) => Promise<void>;
  resetUserPassword: (userId: string, newPassword: string) => Promise<{success: boolean, message: string}>;
  
  fetchUserActivityLog: () => Promise<void>;
  logUserActivity: (log: Omit<UserActivityLog, 'id' | 'timestamp'>) => Promise<void>;
  undoUserStatusChange: (logId: string, performingUser: User) => Promise<boolean>;

  fetchSystemSettings: () => Promise<void>;
  updateSystemSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  setMovementDialogState: (state: Partial<MovementDialogState>) => void;
};


const translateStatus = (status: UserStatus): string => {
    switch (status) {
        case 'Active': return 'Ativo';
        case 'Blocked': return 'Bloqueado';
        case 'Pending Approval': return 'Aguardando Aprovação';
        case 'Rejected': return 'Rejeitado';
        default: return status;
    }
}

const defaultUnits = ['Unidade', 'Caixa', 'Pacote', 'Rolo', 'Galão', 'Litro', 'Kg', 'Metro'];
const defaultCategories = [
    'Alimentos',
    'Material de Escritório',
    'Material de Limpeza',
    'Cozinha e Descartáveis',
    'Decoração e Eventos',
    'Material Infantil (EBI)',
    'Eletrônicos e Mídia',
    'Manutenção Predial',
    'Patrimônio',
    'Ação Social',
    'Primeiros Socorros'
];
const defaultLocations: string[] = [];


export const useStore = create<StoreState>()((set, get) => ({
    currentUser: null,
    stockItems: [],
    movements: [],
    categories: [],
    locations: [],
    units: [],
    users: [],
    userActivityLog: [],
    systemSettings: initialSystemSettings,
    movementDialogState: { isOpen: false, item: null, type: null },
    
    setCurrentUser: async (uid) => {
        if (!uid) {
            set({ currentUser: null });
            return;
        }
        if (!isFirebaseInitialized) return;

        try {
            const userDocRef = doc(db, 'users', uid);
            const userDocSnap = await getDoc(userDocRef);
            if(userDocSnap.exists()){
                const userData = { id: userDocSnap.id, ...userDocSnap.data() } as User;
                set({ currentUser: userData });
            } else {
                 set({ currentUser: null });
                 console.warn(`User document not found in Firestore for UID: ${uid}`);
            }

        } catch (error) {
            console.error("Error fetching user data from Firestore:", error);
            set({ currentUser: null });
        }
    },
    
    fetchInitialData: async () => {
        await Promise.all([
            get().fetchItems(),
            get().fetchMovements(),
            get().fetchManagementItems(),
            get().fetchUsers(),
            get().fetchUserActivityLog(),
            get().fetchSystemSettings(),
        ])
    },

    // --- Stock Items ---
    fetchItems: async () => {
        if (!isFirebaseInitialized) return;
        try {
            const stockCollection = collection(db, 'items');
            const snapshot = await getDocs(query(stockCollection, orderBy('name')));
            const items = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as StockItem));
            set({ stockItems: items });
        } catch (error) {
            console.error("Error fetching stock items:", error);
        }
    },
    addStockItem: async (itemData, imageFile) => {
        if (!isFirebaseInitialized) return;
        if (itemData.quantity < 0 || itemData.minimumQuantity < 0) {
            console.error("Quantity and minimum quantity cannot be negative.");
            return;
        }
        try {
            let imageUrl = `https://picsum.photos/seed/${Date.now()}/400/400`;

            if (imageFile) {
                const storageRef = ref(storage, `items/item_${Date.now()}_${imageFile.name}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const firestoreData = {
                ...itemData,
                quantity: itemData.quantity || 0,
                location: itemData.location || '',
                expirationDate: itemData.expirationDate || null,
                imageUrl,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };
            
            const docRef = await addDoc(collection(db, 'items'), firestoreData);
            
            const finalItem: StockItem = {
                id: docRef.id,
                ...itemData,
                quantity: firestoreData.quantity,
                imageUrl,
            };
            
            set(produce((state: StoreState) => {
                state.stockItems.push(finalItem);
                state.stockItems.sort((a, b) => a.name.localeCompare(b.name));
            }));

            if(finalItem.quantity > 0){
                await get().addMovement({
                    itemId: docRef.id,
                    itemName: finalItem.name,
                    type: 'entry',
                    quantity: finalItem.quantity,
                });
            }

        } catch (error) {
            console.error("Error in addStockItem:", error);
        }
    },
   updateStockItem: async (item, imageFile) => {
        if (!isFirebaseInitialized) return;
         if (item.quantity < 0 || item.minimumQuantity < 0) {
            console.error("Quantity and minimum quantity cannot be negative.");
            return;
        }
        try {
            const { id, ...itemData } = item;
            
            let imageUrl = item.imageUrl;
            if (imageFile) {
                if (item.imageUrl && item.imageUrl.includes('firebasestorage.googleapis.com')) {
                    try {
                        const oldImageRef = ref(storage, item.imageUrl);
                        await deleteObject(oldImageRef);
                    } catch (e: any) {
                         if (e.code !== 'storage/object-not-found') {
                            console.error("Could not delete old image:", e);
                         }
                    }
                }
                const storageRef = ref(storage, `items/item_${id}_${imageFile.name}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const firestoreData = {
                ...itemData,
                imageUrl,
                updatedAt: serverTimestamp(),
            };
            
            delete (firestoreData as any).quantity;
            
            const itemRef = doc(db, 'items', id);
            await updateDoc(itemRef, firestoreData as any);

            set(produce((state: StoreState) => {
                const index = state.stockItems.findIndex(i => i.id === id);
                if(index !== -1) {
                    const originalQuantity = state.stockItems[index].quantity;
                    state.stockItems[index] = { ...item, quantity: originalQuantity, imageUrl };
                    state.stockItems.sort((a, b) => a.name.localeCompare(b.name));
                }
            }));
        } catch (error) {
            console.error("Error updating stock item:", error);
        }
    },
    deleteStockItem: async (id) => {
       if (!isFirebaseInitialized) return;
       const itemToDelete = get().stockItems.find(item => item.id === id);
        if (!itemToDelete) return;

        try {
            await deleteDoc(doc(db, 'items', id));

            if (itemToDelete.imageUrl && itemToDelete.imageUrl.includes('firebasestorage.googleapis.com')) {
                try {
                    const imageRef = ref(storage, itemToDelete.imageUrl);
                    await deleteObject(imageRef);
                } catch (storageError: any) {
                    if (storageError.code !== 'storage/object-not-found') {
                        console.error("Error deleting item image from Storage:", storageError);
                    }
                }
            }

            set(produce((state: StoreState) => {
                state.stockItems = state.stockItems.filter(item => item.id !== id);
            }));
        } catch (error) {
            console.error("Error deleting stock item:", error);
        }
    },
    
    // --- Movements ---
    fetchMovements: async () => {
        if (!isFirebaseInitialized) return;
        try {
            const movementsCollection = collection(db, 'movements');
            const snapshot = await getDocs(query(movementsCollection, orderBy('date', 'desc')));
            const movements = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Movement));
            set({ movements: movements });
        } catch (error) {
            console.error("Error fetching movements:", error);
        }
    },
    addMovement: async (movement) => {
        if (!isFirebaseInitialized) return;
        const batch = writeBatch(db);

        const itemRef = doc(db, 'items', movement.itemId);
        const itemInState = get().stockItems.find(item => item.id === movement.itemId);
        if (!itemInState) {
            console.error("Item not found in state for movement");
            return;
        }
        
        const newQuantity = movement.type === 'entry'
            ? itemInState.quantity + movement.quantity
            : itemInState.quantity - movement.quantity;
        
        batch.update(itemRef, { quantity: newQuantity });
        
        const newMovement = { ...movement, date: new Date().toISOString() };
        const movementRef = doc(collection(db, 'movements'));
        batch.set(movementRef, newMovement);

        try {
            await batch.commit();
            set(produce((state: StoreState) => {
                state.movements.unshift({ ...newMovement, id: movementRef.id });
                const itemIndex = state.stockItems.findIndex(item => item.id === movement.itemId);
                if (itemIndex !== -1) {
                    state.stockItems[itemIndex].quantity = newQuantity;
                }
            }));
        } catch(error) {
            console.error("Error committing movement batch:", error);
        }
    },

    checkAndNotifyLowStock: (itemId: string, exitQuantity: number) => {
      const { stockItems, users } = get();
      const item = stockItems.find(i => i.id === itemId);
      if (!item) return;

      const oldQuantity = item.quantity + exitQuantity;

      if (oldQuantity > item.minimumQuantity && item.quantity <= item.minimumQuantity) {
        const usersToNotify = users.filter(u => u.preferences?.lowStockEmailAlerts);
        if (usersToNotify.length > 0) {
          // sendLowStockEmail(usersToNotify, item);
        }
      }
    },

    // --- Management Items (Categories, etc.) ---
    fetchManagementItems: async (options) => {
        if (!isFirebaseInitialized) return;
        const resetAndSeed = async (collectionName: 'categories' | 'locations' | 'units', defaultData: string[]) => {
            const collectionRef = collection(db, collectionName);
            const existingDocsSnap = await getDocs(collectionRef);
            const deleteBatch = writeBatch(db);
            existingDocsSnap.forEach(doc => deleteBatch.delete(doc.ref));
            await deleteBatch.commit();
    
            if (defaultData.length > 0) {
                const addBatch = writeBatch(db);
                defaultData.forEach(name => {
                    const docRef = doc(collection(db, collectionName));
                    addBatch.set(docRef, { name });
                });
                await addBatch.commit();
            }
        };

        try {
            if (options?.resetCategories) {
                await resetAndSeed('categories', defaultCategories);
            }
            if (options?.resetLocations) {
                await resetAndSeed('locations', defaultLocations);
            }
            if (options?.resetUnits) {
                await resetAndSeed('units', defaultUnits);
            }
            
            if(options?.resetCategories || options?.resetLocations || options?.resetUnits) {
                await get().fetchManagementItems();
                return;
            }

            const [categories, locations, units] = await Promise.all(
                ['categories', 'locations', 'units'].map(async (col) => {
                    const collectionRef = collection(db, col);
                    const snapshot = await getDocs(query(collectionRef, orderBy('name')));
                    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ManagementItem));
                })
            );

            let needsReFetch = false;
            if (categories.length === 0) {
                const batch = writeBatch(db);
                defaultCategories.forEach(name => {
                    const docRef = doc(collection(db, 'categories'));
                    batch.set(docRef, { name });
                });
                await batch.commit();
                needsReFetch = true;
            }
            if (units.length === 0) {
                const batch = writeBatch(db);
                defaultUnits.forEach(name => {
                    const docRef = doc(collection(db, 'units'));
                    batch.set(docRef, { name });
                });
                await batch.commit();
                needsReFetch = true;
            }
             if (locations.length === 0 && defaultLocations.length > 0) {
                const batch = writeBatch(db);
                defaultLocations.forEach(name => {
                    const docRef = doc(collection(db, 'locations'));
                    batch.set(docRef, { name });
                });
                await batch.commit();
                needsReFetch = true;
            }


            if(needsReFetch) {
                await get().fetchManagementItems();
            } else {
                set({ categories, locations, units });
            }

        } catch (error) {
            console.error("Error fetching/resetting management items:", error);
        }
    },


    addManagementItem: async (collectionName, name) => {
        if (!isFirebaseInitialized) return false;
        const trimmedName = name.trim();
        if (!trimmedName) return false;
    
        const state = get();
        let existingItems: ManagementItem[];
        switch (collectionName) {
            case 'categories': existingItems = state.categories; break;
            case 'locations': existingItems = state.locations; break;
            case 'units': existingItems = state.units; break;
            default: return false;
        }

        const isDuplicate = existingItems.some(item => item.name.trim().toLowerCase() === trimmedName.toLowerCase());
        if (isDuplicate) {
            console.log(`Duplicate found for "${trimmedName}" in ${collectionName}.`);
            return false;
        }

        try {
            const docRef = await addDoc(collection(db, collectionName), { name: trimmedName });
            const newItem = { id: docRef.id, name: trimmedName };
            set(produce((draft: StoreState) => {
                draft[collectionName].push(newItem);
                draft[collectionName].sort((a, b) => a.name.localeCompare(b.name));
            }));
            return true;
        } catch (error) {
            console.error(`Error adding to ${collectionName}:`, error);
            return false;
        }
    },

    removeManagementItem: async (collectionName, id) => {
        if (!isFirebaseInitialized) return false;
        const state = get();
        const { stockItems } = state;
        let itemsList: ManagementItem[];
        let fieldName: 'category' | 'location' | 'unit';

        switch(collectionName) {
            case 'categories':
                itemsList = state.categories;
                fieldName = 'category';
                break;
            case 'locations':
                itemsList = state.locations;
                fieldName = 'location';
                break;
            case 'units':
                itemsList = state.units;
                fieldName = 'unit';
                break;
            default:
                console.error("Invalid collection name for removal:", collectionName);
                return false;
        }

        const itemToRemove = itemsList.find(i => i.id === id);
        if (!itemToRemove) {
            console.error("Item to remove not found in state:", id);
            return false;
        }

        const isInUse = stockItems.some(item => (item as any)[fieldName] === itemToRemove.name);
        if (isInUse) {
            console.log(`Cannot remove "${itemToRemove.name}", it is in use.`);
            return false;
        }

        try {
            await deleteDoc(doc(db, collectionName, id));
            set(produce((draft: StoreState) => {
                draft[collectionName] = draft[collectionName].filter(item => item.id !== id);
            }));
            return true;
        } catch (error) {
            console.error(`Error removing from ${collectionName}:`, error);
            return false;
        }
    },
    
    // --- Users ---
    fetchUsers: async () => {
        if (!isFirebaseInitialized) return;
        try {
            const usersCollection = collection(db, 'users');
            const snapshot = await getDocs(usersCollection);
            const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            set({ users });
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    },
    
    addUser: async (user, performingUser) => {
        if (!isFirebaseInitialized) return;
        try {
             const newUserWithDefaults: Omit<User, 'id'> = {
                ...user,
                status: 'Active',
                phone: user.phone || '',
                isTemporaryPassword: true,
                avatarUrl: `https://picsum.photos/seed/${Math.random()}/100/100`,
                preferences: {
                    lowStockEmailAlerts: false,
                    newsAndUpdatesEmails: false,
                },
             };
            const docRef = await addDoc(collection(db, 'users'), newUserWithDefaults);
            const finalUser = { ...newUserWithDefaults, id: docRef.id };

            set(produce((state: StoreState) => {
                state.users.unshift(finalUser);
            }));

            await get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: finalUser.id,
                targetUserName: finalUser.name,
                action: 'Cadastro de Usuário',
                details: `Usuário criado com a função '${finalUser.role}' e status '${translateStatus(finalUser.status)}'.`
            });
        } catch (error) {
            console.error("Error adding user:", error);
        }
    },

    updateUser: async (user, performingUser) => {
        if (!isFirebaseInitialized) return;
        const originalUser = get().users.find(u => u.id === user.id);
        if (!originalUser) return;
        
        try {
            const userRef = doc(db, 'users', user.id);
            const {id, ...userData} = user;
            await updateDoc(userRef, userData as any);

            set(produce((state: StoreState) => {
                 const index = state.users.findIndex(u => u.id === user.id);
                if(index !== -1) {
                    state.users[index] = user;
                }
            }));
            const changes: string[] = [];
            if(originalUser.name !== user.name) changes.push(`Nome alterado de "${originalUser.name}" para "${user.name}".`);
            if(originalUser.email !== user.email) changes.push('E-mail alterado.');
            if(originalUser.phone !== user.phone) changes.push('Telefone alterado.');
            if(originalUser.role !== user.role) changes.push(`Função alterada de "${originalUser.role}" para "${user.role}".`);
            if(originalUser.status !== user.status) changes.push(`Status alterado de "${translateStatus(originalUser.status)}" para "${translateStatus(user.status)}".`);
            if(originalUser.preferences?.lowStockEmailAlerts !== user.preferences?.lowStockEmailAlerts){
                changes.push(`Alertas de estoque baixo ${user.preferences?.lowStockEmailAlerts ? 'ativados' : 'desativados'}.`)
            }
             await get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: user.id,
                targetUserName: user.name,
                action: 'Atualização de Usuário',
                details: changes.join(' ') || 'Nenhuma alteração detectada.'
            });
        } catch (error) {
            console.error("Error updating user:", error);
        }
    },
    
    updateUserProfile: async (userId, data) => {
        if (!isFirebaseInitialized) return;
        try {
            const userRef = doc(db, 'users', userId);
            const updateData: { name?: string; avatarUrl?: string } = {};
            if(data.name){
                updateData.name = data.name;
            }

            if (data.avatarFile) {
                const storageRef = ref(storage, `avatars/${userId}/${data.avatarFile.name}`);
                const snapshot = await uploadBytes(storageRef, data.avatarFile);
                const downloadURL = await getDownloadURL(snapshot.ref);
                updateData.avatarUrl = downloadURL;
            }

            if(Object.keys(updateData).length > 0){
                await updateDoc(userRef, updateData);
            }
            
            set(produce((state: StoreState) => {
                const user = state.users.find(u => u.id === userId);
                if (user) {
                    if (updateData.name) user.name = updateData.name;
                    if (updateData.avatarUrl) user.avatarUrl = updateData.avatarUrl;
                }
            }));
        } catch (error) {
            console.error("Error updating user profile:", error);
            throw error;
        }
    },

    updateUserPreferences: async (userId, preferences) => {
        if (!isFirebaseInitialized) return;
        try {
            const userRef = doc(db, 'users', userId);
            await updateDoc(userRef, { preferences });
            set(produce((state: StoreState) => {
                const user = state.users.find(u => u.id === userId);
                if (user) {
                    user.preferences = preferences;
                }
            }));
        } catch (error) {
            console.error("Error updating user preferences:", error);
        }
    },

    deleteUser: async (id, performingUser) => {
        if (!isFirebaseInitialized) return;
        const userToDelete = get().users.find(u => u.id === id);
        if (!userToDelete) return;
        
        try {
            await deleteDoc(doc(db, 'users', id));
            set(produce((state: StoreState) => {
                state.users = state.users.filter(u => u.id !== id);
            }));
            await get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: userToDelete.id,
                targetUserName: userToDelete.name,
                action: 'Exclusão de Usuário',
            });
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    },
    
    approveUser: async (id, performingUser) => {
        if (!isFirebaseInitialized) return;
        const user = get().users.find(u => u.id === id);
        if (user && user.status === 'Pending Approval') {
            const previousStatus = user.status;
            try {
                const userRef = doc(db, 'users', id);
                await updateDoc(userRef, { status: 'Active' });
                set(produce((state: StoreState) => {
                     const userToUpdate = state.users.find(u => u.id === id);
                     if(userToUpdate) userToUpdate.status = 'Active';
                }));
                 await get().logUserActivity({
                    performingUserId: performingUser.id,
                    performingUserName: performingUser.name,
                    targetUserId: user.id,
                    targetUserName: user.name,
                    action: 'Aprovação de Usuário',
                    details: `Status alterado de "${translateStatus(previousStatus)}" para "${translateStatus('Active')}".`,
                    previousState: { status: previousStatus },
                    canBeUndone: true,
                });
            } catch (error) {
                console.error("Error approving user:", error);
            }
        }
    },

    rejectUser: async (id, performingUser) => {
        if (!isFirebaseInitialized) return;
        const userToReject = get().users.find(u => u.id === id);
        if (!userToReject) return;
        
        const previousStatus = userToReject.status;
        try {
            const userRef = doc(db, 'users', id);
            await updateDoc(userRef, { status: 'Rejected' });
            set(produce((state: StoreState) => {
                const user = state.users.find(u => u.id === id);
                if (user) user.status = 'Rejected';
            }));
            await get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: userToReject.id,
                targetUserName: userToReject.name,
                action: 'Rejeição de Usuário',
                details: `Status alterado de "${translateStatus(previousStatus)}" para "${translateStatus('Rejected')}".`,
                previousState: { status: previousStatus },
                canBeUndone: true,
            });
        } catch (error) {
            console.error("Error rejecting user:", error);
        }
    },
    
    setTemporaryPasswordFlag: async (userId: string, isTemporary: boolean) => {
        if (!isFirebaseInitialized) return;
        try {
            const userRef = doc(db, 'users', userId);
            await updateDoc(userRef, { isTemporaryPassword: isTemporary });
            set(produce((state: StoreState) => {
                const user = state.users.find(u => u.id === userId);
                if (user) {
                    user.isTemporaryPassword = isTemporary;
                }
            }));
        } catch (error) {
            console.error("Error setting temporary password flag:", error);
        }
    },

    resetUserPassword: async (userId, newPassword) => {
        if (!isFirebaseInitialized) return { success: false, message: 'Firebase não inicializado.' };
        try {
            const result = await resetPasswordAction({ userId, newPassword });
            if (result.success) {
                 set(produce((state: StoreState) => {
                    const user = state.users.find(u => u.id === userId);
                    if (user) {
                        user.isTemporaryPassword = true;
                    }
                }));
            }
            return result;
        } catch (error: any) {
            console.error("Error resetting password in store:", error);
            return { success: false, message: error.message || 'Um erro desconhecido ocorreu.' };
        }
    },

    // --- User Activity Log ---
    fetchUserActivityLog: async () => {
        if (!isFirebaseInitialized) return;
        try {
            const logCollection = collection(db, 'userActivityLog');
            const q = query(logCollection, orderBy('timestamp', 'desc'));
            const snapshot = await getDocs(q);
            const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserActivityLog));
            set({ userActivityLog: logs });
        } catch (error) {
            console.error("Error fetching activity log:", error);
        }
    },

    logUserActivity: async (log) => {
        if (!isFirebaseInitialized) return;
        try {
            const logWithTimestamp = { ...log, timestamp: serverTimestamp() };
            const docRef = await addDoc(collection(db, 'userActivityLog'), logWithTimestamp);
            
            const finalLog = { ...log, id: docRef.id, timestamp: new Timestamp(Math.floor(Date.now() / 1000), 0) };
            
            set(produce((state: StoreState) => {
                state.userActivityLog.unshift(finalLog);
            }));
        } catch (error) {
            console.error("Error logging user activity:", error);
        }
    },

    undoUserStatusChange: async (logId: string, performingUser: User) => {
        if (!isFirebaseInitialized) return false;
        const logToUndo = get().userActivityLog.find(log => log.id === logId);

        if (!logToUndo || !logToUndo.canBeUndone || !logToUndo.targetUserId || !logToUndo.previousState?.status) {
            return false;
        }
        
        const targetUser = get().users.find(u => u.id === logToUndo.targetUserId);
        if(!targetUser) return false;

        const originalStatus = logToUndo.previousState.status;
        
        const batch = writeBatch(db);
        
        const userRef = doc(db, 'users', logToUndo.targetUserId);
        batch.update(userRef, { status: originalStatus });

        const logRef = doc(db, 'userActivityLog', logId);
        batch.update(logRef, { canBeUndone: false });
        
        try {
            await batch.commit();

            set(produce((state: StoreState) => {
                const userToUpdate = state.users.find(u => u.id === logToUndo.targetUserId);
                if(userToUpdate) userToUpdate.status = originalStatus;
                
                const log = state.userActivityLog.find(l => l.id === logId);
                if(log) log.canBeUndone = false;
            }));
            
            await get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: targetUser.id,
                targetUserName: targetUser.name,
                action: 'Ação Desfeita',
                details: `Status de ${targetUser.name} revertido para "${translateStatus(originalStatus)}" (Ref. Log: ${logId})`,
            });
            return true;
        } catch (error) {
            console.error("Error undoing user status change:", error);
            return false;
        }
    },

    // --- System Settings ---
    fetchSystemSettings: async () => {
        if (!isFirebaseInitialized) return;
        try {
            const settingsDocRef = doc(db, 'systemSettings', 'global');
            const docSnap = await getDoc(settingsDocRef);
            if (docSnap.exists()) {
                set(produce((state: StoreState) => {
                    state.systemSettings = { ...initialSystemSettings, ...docSnap.data() };
                }));
            } else {
                await get().updateSystemSettings(initialSystemSettings);
            }
        } catch (error) {
            console.error("Error fetching system settings:", error);
        }
    },
   updateSystemSettings: async (settings) => {
        if (!isFirebaseInitialized) return;
        try {
            const settingsDocRef = doc(db, 'systemSettings', 'global');
            await setDoc(settingsDocRef, settings, { merge: true });
            set(produce((state: StoreState) => {
                state.systemSettings = { ...state.systemSettings, ...settings };
            }));
        } catch (error) {
             console.error("Error updating system settings:", error);
        }
    },


    setMovementDialogState: (state) => {
        set(produce((draft: StoreState) => {
            draft.movementDialogState = { ...draft.movementDialogState, ...state };
        }));
    },

}));
