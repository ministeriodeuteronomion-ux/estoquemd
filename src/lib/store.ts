
import { create } from 'zustand';
import { produce } from 'immer';
import { sendLowStockEmail } from './email';
import { db } from './firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';


export type StockItem = {
    id: string;
    imageUrl: string;
    dataAiHint: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    location?: string; 
    minimumQuantity: number;
    expirationDate?: string; 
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
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  preferences?: UserPreferences;
};

export type UserActivityLog = {
  id: string;
  timestamp: string;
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
        adminArea: string;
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

const initialUsers: User[] = [
  {
    id: 'user-1',
    name: 'Lúcio Cardoso',
    email: 'lucio.cardoso@deuteronomion.com',
    role: 'Super Admin',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1005/50/50',
    preferences: {
        lowStockEmailAlerts: true,
        newsAndUpdatesEmails: false,
    }
  },
];


const initialSystemSettings: SystemSettings = {
    logoUrl: null,
    menuNames: {
        stockDashboard: 'Painel de Estoque',
        movements: 'Movimentações',
        dashboard: 'Dashboard',
        management: 'Gerenciamento',
        adminArea: 'ÁREA DO ADMINISTRADOR',
        users: 'Usuários',
        auditLog: 'Trilha de Auditoria',
        systemSettings: 'Configurações do Sistema',
    },
    supportWhatsapp: '5521987393550',
    supportEmail: 'contato@deuteronomion.com',
};


type StoreState = {
  stockItems: StockItem[];
  movements: Movement[];
  categories: ManagementItem[];
  locations: ManagementItem[];
  units: ManagementItem[];
  users: User[];
  userActivityLog: UserActivityLog[];
  systemSettings: SystemSettings;
  movementDialogState: MovementDialogState;
  fetchStockItems: () => Promise<void>;
  addStockItem: (item: Omit<StockItem, 'id' | 'quantity'>) => Promise<void>;
  updateStockItem: (item: StockItem) => Promise<void>;
  deleteStockItem: (id: string) => Promise<void>;
  addMovement: (movement: Omit<Movement, 'id' | 'date'>) => void;
  checkAndNotifyLowStock: (itemId: string, exitQuantity: number) => void;
  fetchManagementItems: () => Promise<void>;
  addManagementItem: (collectionName: 'categories' | 'locations' | 'units', name: string) => Promise<boolean>;
  removeManagementItem: (collectionName: 'categories' | 'locations' | 'units', id: string) => Promise<void>;
  addUser: (
    user: Omit<User, 'id' | 'avatarUrl' | 'status'>,
    performingUser: User
  ) => void;
  updateUser: (user: User, performingUser: User) => void;
  updateUserProfile: (
    userId: string,
    data: { name?: string; avatarUrl?: string }
  ) => void;
  updateUserPreferences: (userId: string, preferences: UserPreferences) => void;
  deleteUser: (id: string, performingUser: User) => void;
  approveUser: (id: string, performingUser: User) => void;
  rejectUser: (id: string, performingUser: User) => void;
  undoUserStatusChange: (logId: string, performingUser: User) => boolean;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
  setMovementDialogState: (state: Partial<MovementDialogState>) => void;
};


const generateId = (prefix: string) => `${prefix}${new Date().getTime()}${Math.random()}`;

const translateStatus = (status: UserStatus): string => {
    switch (status) {
        case 'Active': return 'Ativo';
        case 'Blocked': return 'Bloqueado';
        case 'Pending Approval': return 'Aguardando Aprovação';
        case 'Rejected': return 'Rejeitado';
        default: return status;
    }
}


export const useStore = create<StoreState>()((set, get) => ({
    stockItems: [],
    movements: [],
    categories: [],
    locations: [],
    units: [],
    users: initialUsers,
    userActivityLog: [],
    systemSettings: initialSystemSettings,
    movementDialogState: { isOpen: false, item: null, type: null },

    logUserActivity: (log: Omit<UserActivityLog, 'id' | 'timestamp'>) => {
        set(produce((state: StoreState) => {
            state.userActivityLog.unshift({
                ...log,
                id: generateId('log'),
                timestamp: new Date().toISOString(),
            });
        }));
    },
    
    fetchStockItems: async () => {
        const stockCollection = collection(db, 'stockItems');
        const snapshot = await getDocs(stockCollection);
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StockItem));
        set({ stockItems: items });
    },

    addStockItem: async (item) => {
        const itemWithQuantity = { ...item, quantity: 0 };
        const docRef = await addDoc(collection(db, 'stockItems'), itemWithQuantity);
        set(produce((state: StoreState) => {
            state.stockItems.unshift({ ...itemWithQuantity, id: docRef.id });
        }));
    },

    updateStockItem: async (item) => {
        const itemRef = doc(db, 'stockItems', item.id);
        const { id, ...itemData } = item;
        await updateDoc(itemRef, itemData);
        set(produce((state: StoreState) => {
            const index = state.stockItems.findIndex(i => i.id === item.id);
            if(index !== -1) {
                state.stockItems[index] = item;
            }
        }));
    },

    deleteStockItem: async (id) => {
        await deleteDoc(doc(db, 'stockItems', id));
        set(produce((state: StoreState) => {
            state.stockItems = state.stockItems.filter(item => item.id !== id);
        }));
    },
    
    addMovement: (movement) => set(produce((state: StoreState) => {
        const newMovement = { ...movement, id: generateId('mov'), date: new Date().toISOString() };
        state.movements.unshift(newMovement);

        const itemIndex = state.stockItems.findIndex(item => item.id === movement.itemId);
        if (itemIndex !== -1) {
            const item = state.stockItems[itemIndex];
            if (movement.type === 'entry') {
                item.quantity += movement.quantity;
            } else {
                item.quantity -= movement.quantity;
            }
            // Update the item in Firestore
            const itemRef = doc(db, 'stockItems', item.id);
            updateDoc(itemRef, { quantity: item.quantity });
        }
    })),

    checkAndNotifyLowStock: (itemId: string, exitQuantity: number) => {
      const { stockItems, users } = get();
      const item = stockItems.find(i => i.id === itemId);
      if (!item) return;

      const oldQuantity = item.quantity + exitQuantity; // Estoque antes da saída

      // Verifica se o estoque cruzou o limite mínimo
      if (oldQuantity > item.minimumQuantity && item.quantity <= item.minimumQuantity) {
        const usersToNotify = users.filter(
          u => u.preferences?.lowStockEmailAlerts
        );

        if (usersToNotify.length > 0) {
          sendLowStockEmail(usersToNotify, item);
        }
      }
    },

    fetchManagementItems: async () => {
        const collections = ['categories', 'locations', 'units'];
        const [categories, locations, units] = await Promise.all(
            collections.map(async (col) => {
                const snapshot = await getDocs(collection(db, col));
                return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ManagementItem));
            })
        );
        set({ categories, locations, units });
    },

    addManagementItem: async (collectionName, name) => {
        const state = get();
        const existingItems = state[collectionName];

        if (existingItems.some(item => item.name.toLowerCase() === name.toLowerCase())) {
            return false;
        }

        const docRef = await addDoc(collection(db, collectionName), { name });
        const newItem = { id: docRef.id, name };
        
        set(produce((draft: StoreState) => {
            draft[collectionName].push(newItem);
        }));

        return true;
    },

    removeManagementItem: async (collectionName, id) => {
        await deleteDoc(doc(db, collectionName, id));
        set(produce((draft: StoreState) => {
            draft[collectionName] = draft[collectionName].filter(item => item.id !== id);
        }));
    },
    
    addUser: (user, performingUser) => {
        const newUser: User = { 
            ...user, 
            id: generateId('user'), 
            status: 'Pending Approval',
            avatarUrl: `https://picsum.photos/seed/${Math.random()}/50/50`,
            preferences: user.preferences || {
                lowStockEmailAlerts: user.role === 'Super Admin' ? true : false,
                newsAndUpdatesEmails: false,
            }
        };
         set(produce((state: StoreState) => {
            state.users.unshift(newUser);
        }));
         get().logUserActivity({
            performingUserId: performingUser.id,
            performingUserName: performingUser.name,
            targetUserId: newUser.id,
            targetUserName: newUser.name,
            action: 'Cadastro de Usuário',
            details: `Usuário criado com a função '${newUser.role}' e status '${translateStatus(newUser.status)}'.`
        });
    },

    updateUser: (user, performingUser) => {
        const originalUser = get().users.find(u => u.id === user.id);
        if (!originalUser) return;

         set(produce((state: StoreState) => {
             const index = state.users.findIndex(u => u.id === user.id);
            if(index !== -1) {
                state.users[index] = user;
            }
        }));

        const changes: string[] = [];
        if(originalUser.name !== user.name) changes.push(`Nome alterado de "${originalUser.name}" para "${user.name}".`);
        if(originalUser.email !== user.email) changes.push(`Email alterado.`);
        if(originalUser.role !== user.role) changes.push(`Função alterada de "${originalUser.role}" para "${user.role}".`);
        if(originalUser.status !== user.status) changes.push(`Status alterado de "${translateStatus(originalUser.status)}" para "${translateStatus(user.status)}".`);
        if(originalUser.preferences?.lowStockEmailAlerts !== user.preferences?.lowStockEmailAlerts){
            changes.push(`Alertas de estoque baixo ${user.preferences?.lowStockEmailAlerts ? 'ativados' : 'desativados'}.`)
        }

         get().logUserActivity({
            performingUserId: performingUser.id,
            performingUserName: performingUser.name,
            targetUserId: user.id,
            targetUserName: user.name,
            action: 'Atualização de Usuário',
            details: changes.join(' ') || 'Nenhuma alteração detectada.'
        });
    },
    
    updateUserProfile: (userId, data) => {
        set(produce((state: StoreState) => {
            const user = state.users.find(u => u.id === userId);
            if (user) {
                if (data.name) user.name = data.name;
                if (data.avatarUrl) user.avatarUrl = data.avatarUrl;
            }
        }));
    },

    updateUserPreferences: (userId, preferences) => {
        set(produce((state: StoreState) => {
            const user = state.users.find(u => u.id === userId);
            if (user) {
                user.preferences = preferences;
            }
        }));
    },

    deleteUser: (id, performingUser) => {
        const userToDelete = get().users.find(u => u.id === id);
        if (!userToDelete) return;

         set(produce((state: StoreState) => {
            state.users = state.users.filter(u => u.id !== id);
        }));

         get().logUserActivity({
            performingUserId: performingUser.id,
            performingUserName: performingUser.name,
            targetUserId: userToDelete.id,
            targetUserName: userToDelete.name,
            action: 'Exclusão de Usuário',
        });
    },
    
    approveUser: (id, performingUser) => {
        const user = get().users.find(u => u.id === id);
        if (user && user.status === 'Pending Approval') {
            const previousStatus = user.status;
            set(produce((state: StoreState) => {
                 const userToUpdate = state.users.find(u => u.id === id);
                 if(userToUpdate) userToUpdate.status = 'Active';
            }));
             get().logUserActivity({
                performingUserId: performingUser.id,
                performingUserName: performingUser.name,
                targetUserId: user.id,
                targetUserName: user.name,
                action: 'Aprovação de Usuário',
                details: `Status alterado de "${translateStatus(previousStatus)}" para "${translateStatus('Active')}".`,
                previousState: { status: previousStatus },
                canBeUndone: true,
            });
        }
    },

    rejectUser: (id, performingUser) => {
        const userToReject = get().users.find(u => u.id === id);
        if (!userToReject) return;
        
        const previousStatus = userToReject.status;
        set(produce((state: StoreState) => {
            const user = state.users.find(u => u.id === id);
            if (user) {
                user.status = 'Rejected';
            }
        }));

         get().logUserActivity({
            performingUserId: performingUser.id,
            performingUserName: performingUser.name,
            targetUserId: userToReject.id,
            targetUserName: userToReject.name,
            action: 'Rejeição de Usuário',
            details: `Status alterado de "${translateStatus(previousStatus)}" para "${translateStatus('Rejected')}".`,
            previousState: { status: previousStatus },
            canBeUndone: true,
        });
    },

    undoUserStatusChange: (logId: string, performingUser: User) => {
        const logToUndo = get().userActivityLog.find(log => log.id === logId);

        if (!logToUndo || !logToUndo.canBeUndone || !logToUndo.targetUserId || !logToUndo.previousState?.status) {
            return false;
        }
        
        const targetUser = get().users.find(u => u.id === logToUndo.targetUserId);
        if(!targetUser) return false;

        const originalStatus = logToUndo.previousState.status;
        
        set(produce((state: StoreState) => {
            const userToUpdate = state.users.find(u => u.id === logToUndo.targetUserId);
            if(userToUpdate) {
                userToUpdate.status = originalStatus;
            }
            const log = state.userActivityLog.find(l => l.id === logId);
            if(log) {
                log.canBeUndone = false;
            }
        }));
        
        get().logUserActivity({
            performingUserId: performingUser.id,
            performingUserName: performingUser.name,
            targetUserId: targetUser.id,
            targetUserName: targetUser.name,
            action: 'Ação Desfeita',
            details: `Status de ${targetUser.name} revertido para "${translateStatus(originalStatus)}" (Ref. Log: ${logId})`,
        });
        return true;
    },

    updateSystemSettings: (settings) => {
        set(produce((state: StoreState) => {
            state.systemSettings = { ...state.systemSettings, ...settings };
        }));
    },

    setMovementDialogState: (state) => {
        set(produce((draft: StoreState) => {
            draft.movementDialogState = { ...draft.movementDialogState, ...state };
        }));
    },

}));
