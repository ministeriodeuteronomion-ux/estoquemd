
import { create } from 'zustand';
import { produce } from 'immer';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { sendLowStockEmail } from './email';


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


const initialStockItems: StockItem[] = [];

const initialMovements: Movement[] = [];

const initialCategories: ManagementItem[] = [];

const initialLocations: ManagementItem[] = [];

const initialUnits: ManagementItem[] = [];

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
  addStockItem: (item: Omit<StockItem, 'id'>) => void;
  updateStockItem: (item: StockItem) => void;
  deleteStockItem: (id: string) => void;
  addMovement: (movement: Omit<Movement, 'id' | 'date'>) => void;
  checkAndNotifyLowStock: (itemId: string, exitQuantity: number) => void;
  addCategory: (name: string) => boolean;
  removeCategory: (id: string) => void;
  addLocation: (name: string) => boolean;
  removeLocation: (id: string) => void;
  addUnit: (name: string) => boolean;
  removeUnit: (id: string) => void;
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

    }),
    {
      name: 'stock-app-storage', 
      storage: createJSONStorage(() => localStorage), 
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(([key]) => !['movementDialogState'].includes(key)).map(([key, value]) => {
             if (key === 'systemSettings' && typeof value === 'object' && value !== null && 'logoUrl' in value) {
                const { logoUrl, ...rest } = value as SystemSettings;
                return [key, { ...rest, logoUrl: null }];
            }
            if (key === 'stockItems' && Array.isArray(value)) {
              return [key, value.map((item: StockItem) => {
                const { imageUrl, ...rest } = item;
                if(typeof imageUrl === 'string' && imageUrl.startsWith('data:image')) {
                    return { ...rest, imageUrl: ''};
                }
                return { ...rest, imageUrl };
              })];
            }
            if (key === 'users' && Array.isArray(value)) {
               return [key, value.map((user: User) => {
                   const { avatarUrl, ...rest } = user;
                   if(typeof avatarUrl === 'string' && avatarUrl.startsWith('data:image')) {
                       return { ...rest, avatarUrl: '' };
                   }
                   return { ...rest, avatarUrl };
               })];
            }
            return [key, value];
          })
        ),
      onRehydrateStorage: (state) => {
        return (restoredState, error) => {
            if (error || !restoredState) return;
            // Always reset systemSettings to initial state on rehydration to avoid saving local changes
            restoredState.systemSettings = initialSystemSettings;
        }
      }
    }
  )
);

    