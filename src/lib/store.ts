
import { create } from 'zustand';
import { produce } from 'immer';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';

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

export type ChatMessage = {
  role: 'user' | 'model';
  text: string;
  action?: string;
  items?: {
    id: string;
    name: string;
    imageUrl: string;
  }[];
};

export type MovementDialogState = {
  isOpen: boolean;
  item: StockItem | null;
  type: 'entry' | 'exit' | null;
};


const initialStockItems: StockItem[] = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/id/10/400/400',
    dataAiHint: 'syringe medical',
    name: 'Seringa Descartável 10ml',
    category: 'Descartáveis',
    quantity: 150,
    unit: 'Unidade',
    location: 'CX M 01',
    minimumQuantity: 50,
    expirationDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(), // Expira em 15 dias
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/id/20/400/400',
    dataAiHint: 'gauze bandage',
    name: 'Gaze Estéril 7,5x7,5cm',
    category: 'Curativos',
    quantity: 500,
    unit: 'Pacote',
    location: 'CX G 01',
    minimumQuantity: 100,
    expirationDate: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString(), // Expira em 6 meses
  },
  {
    id: '3',
    imageUrl: 'https://picsum.photos/id/30/400/400',
    dataAiHint: 'pills medicine',
    name: 'Paracetamol 500mg',
    category: 'Medicamentos',
    quantity: 2000,
    unit: 'Comprimido',
    location: 'CX P 01',
    minimumQuantity: 500,
  },
  {
    id: '4',
    imageUrl: 'https://picsum.photos/id/40/400/400',
    dataAiHint: 'saline solution',
    name: 'Soro Fisiológico 0,9% 500ml',
    category: 'Soluções',
    quantity: 80,
    unit: 'Bolsa',
    minimumQuantity: 20,
    expirationDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(), // Expira em 25 dias
  },
  {
    id: '5',
    imageUrl: 'https://picsum.photos/id/50/400/400',
    dataAiHint: 'gloves medical',
    name: 'Luva Cirúrgica Estéril Tam. 7,5',
    category: 'EPIs',
    quantity: 300,
    unit: 'Par',
    location: 'CX M 01',
    minimumQuantity: 100,
  },
];

const initialMovements: Movement[] = [
    { id: 'm1', itemId: '3', itemName: 'Paracetamol 500mg', type: 'entry', quantity: 500, date: '2024-07-28T00:00:00.000Z' },
    { id: 'm2', itemId: '5', itemName: 'Luva Cirúrgica Estéril Tam. 7,5', type: 'exit', quantity: 100, date: '2024-07-28T00:00:00.000Z' },
    { id: 'm3', itemId: '2', itemName: 'Gaze Estéril 7,5x7,5cm', type: 'entry', quantity: 200, date: '2024-07-27T00:00:00-03:00' },
];

const initialCategories: ManagementItem[] = [
  { id: 'cat1', name: 'Descartáveis' },
  { id: 'cat2', name: 'Curativos' },
  { id: 'cat3', name: 'Medicamentos' },
  { id: 'cat4', name: 'Soluções' },
  { id: 'cat5', name: 'EPIs' },
];

const initialLocations: ManagementItem[] = [
  { id: 'loc1', name: 'CX G 01' },
  { id: 'loc2', name: 'CX G 02' },
  { id: 'loc3', name: 'CX M 01' },
  { id: 'loc4', name: 'CX P 01' },
  { id: 'loc5', name: 'CX P 02' },
];

const initialUnits: ManagementItem[] = [
  { id: 'un1', name: 'Unidade' },
  { id: 'un2', name: 'Pacote' },
  { id: 'un3', name: 'Comprimido' },
  { id: 'un4', name: 'Bolsa' },
  { id: 'un5', name: 'Par' },
  { id: 'un6', name: 'Metros' },
  { id: 'un7', name: 'Kg' },
];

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
  {
    id: 'user-2',
    name: 'Carlos Pereira',
    email: 'carlos.p@example.com',
    role: 'Admin',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1011/50/50',
     preferences: {
        lowStockEmailAlerts: true,
        newsAndUpdatesEmails: true,
    }
  },
  {
    id: 'user-3',
    name: 'Ana Souza',
    email: 'ana.s@example.com',
    role: 'User',
    status: 'Blocked',
    avatarUrl: 'https://picsum.photos/id/1027/50/50',
     preferences: {
        lowStockEmailAlerts: false,
        newsAndUpdatesEmails: false,
    }
  },
   {
    id: 'user-4',
    name: 'Mariana Costa',
    email: 'mariana.c@example.com',
    role: 'User',
    status: 'Pending Approval',
    avatarUrl: 'https://picsum.photos/id/1028/50/50',
     preferences: {
        lowStockEmailAlerts: true,
        newsAndUpdatesEmails: true,
    }
  },
   {
    id: 'user-5',
    name: 'Novo Usuário',
    email: 'lfcs@1080.com',
    role: 'User',
    status: 'Pending Approval',
    avatarUrl: 'https://picsum.photos/id/1029/50/50',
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

const getInitialChatHistory = (): ChatMessage[] => [{
  role: 'model',
  text: 'Sou Mathétes. Posso ajudar a encontrar itens, verificar quantidades ou fornecer informações. Para outras funções, me chame no WhatsApp.'
}];

type StoreState = {
  stockItems: StockItem[];
  movements: Movement[];
  categories: ManagementItem[];
  locations: ManagementItem[];
  units: ManagementItem[];
  users: User[];
  userActivityLog: UserActivityLog[];
  systemSettings: SystemSettings;
  chatHistory: ChatMessage[];
  chatHistoryTimestamp: number | null;
  movementDialogState: MovementDialogState;
  addStockItem: (item: Omit<StockItem, 'id'>) => void;
  updateStockItem: (item: StockItem) => void;
  deleteStockItem: (id: string) => void;
  addMovement: (movement: Omit<Movement, 'id' | 'date'>) => void;
  addCategory: (name: string) => boolean;
  removeCategory: (id: string) => void;
  addLocation: (name: string) => boolean;
  removeLocation: (id: string) => void;
  addUnit: (name: string) => boolean;
  removeUnit: (id: string) => void;
  addUser: (
    user: Omit<User, 'id' | 'avatarUrl' | 'status' | 'role' | 'preferences'> & {
      role?: 'Admin' | 'User';
      status?: UserStatus;
    },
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
  setChatHistory: (history: ChatMessage[]) => void;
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


export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
        stockItems: initialStockItems,
        movements: initialMovements,
        categories: initialCategories,
        locations: initialLocations,
        units: initialUnits,
        users: initialUsers,
        userActivityLog: [],
        systemSettings: initialSystemSettings,
        chatHistory: getInitialChatHistory(),
        chatHistoryTimestamp: new Date().getTime(),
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
        
        addStockItem: (item) => set(produce((state: StoreState) => {
            state.stockItems.unshift({ ...item, id: generateId('item') });
        })),

        updateStockItem: (item) => set(produce((state: StoreState) => {
            const index = state.stockItems.findIndex(i => i.id === item.id);
            if(index !== -1) {
                state.stockItems[index] = item;
            }
        })),

        deleteStockItem: (id) => set(produce((state: StoreState) => {
            state.stockItems = state.stockItems.filter(item => item.id !== id);
        })),
        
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
            }
        })),
        
        addCategory: (name) => {
            let success = false;
            set(produce((state: StoreState) => {
                if (!state.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
                    state.categories.push({ id: generateId('cat'), name });
                    success = true;
                }
            }));
            return success;
        },
        removeCategory: (id) => set(produce((state: StoreState) => {
            state.categories = state.categories.filter(c => c.id !== id);
        })),
        
        addLocation: (name) => {
            let success = false;
            set(produce((state: StoreState) => {
                if (!state.locations.some(l => l.name.toLowerCase() === name.toLowerCase())) {
                    state.locations.push({ id: generateId('loc'), name });
                    success = true;
                }
            }));
            return success;
        },
        removeLocation: (id) => set(produce((state: StoreState) => {
            state.locations = state.locations.filter(l => l.id !== id);
        })),

        addUnit: (name) => {
            let success = false;
            set(produce((state: StoreState) => {
                if (!state.units.some(u => u.name.toLowerCase() === name.toLowerCase())) {
                    state.units.push({ id: generateId('un'), name });
                    success = true;
                }
            }));
            return success;
        },
        removeUnit: (id) => set(produce((state: StoreState) => {
            state.units = state.units.filter(u => u.id !== id);
        })),

        addUser: (user, performingUser) => {
            const newUser: User = { 
                ...user, 
                id: generateId('user'), 
                status: user.status || 'Pending Approval',
                role: user.role || 'User',
                avatarUrl: `https://picsum.photos/seed/${Math.random()}/50/50`,
                preferences: {
                    lowStockEmailAlerts: true,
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

        setChatHistory: (history: ChatMessage[]) => {
            set(produce((state: StoreState) => {
                state.chatHistory = history;
                state.chatHistoryTimestamp = new Date().getTime();
            }));
        },

        setMovementDialogState: (state) => {
            set(produce((draft: StoreState) => {
                draft.movementDialogState = { ...draft.movementDialogState, ...state };
            }));
        },

    }),
    {
      name: 'stock-app-storage', 
      storage: createJSONStorage(() => localStorage), 
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(([key]) => key !== 'systemSettings').map(([key, value]) => {
             if (key === 'systemSettings' && typeof value === 'object' && value !== null && 'logoUrl' in value) {
                // Return a version of systemSettings with a null logoUrl
                return [key, { ...value, logoUrl: null }];
            }
            if (key === 'stockItems' && Array.isArray(value)) {
              return [key, value.map((item: StockItem) => {
                const { imageUrl, ...rest } = item;
                // Return item without imageUrl if it's a base64 string, otherwise keep the original item.
                return (typeof imageUrl === 'string' && imageUrl.startsWith('data:image')) ? rest : item;
              })];
            }
            if (key === 'users' && Array.isArray(value)) {
               return [key, value.map((user: User) => {
                   const { avatarUrl, ...rest } = user;
                   // Return user without avatarUrl if it's a base64 string, otherwise keep the original user.
                   return (typeof avatarUrl === 'string' && avatarUrl.startsWith('data:image')) ? rest : user;
               })];
            }
            return [key, value];
          })
        ),
      onRehydrateStorage: (state) => {
        return (restoredState, error) => {
            if (error || !restoredState) return;
            // Always reset systemSettings to initial state on rehydration
            restoredState.systemSettings = initialSystemSettings;

            const now = new Date().getTime();
            const THIRTY_SECONDS = 30 * 1000;
            if (restoredState.chatHistoryTimestamp && (now - restoredState.chatHistoryTimestamp > THIRTY_SECONDS)) {
                restoredState.chatHistory = getInitialChatHistory();
                restoredState.chatHistoryTimestamp = now;
            }
        }
      }
    }
  )
);

    