import { create } from 'zustand';
import { produce } from 'immer';

export type StockItem = {
    id: string;
    imageUrl: string;
    dataAiHint: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    location: string;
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

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User';
  status: 'Active' | 'Blocked' | 'Pending Approval';
  avatarUrl?: string;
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
  },
  {
    id: '4',
    imageUrl: 'https://picsum.photos/id/40/400/400',
    dataAiHint: 'saline solution',
    name: 'Soro Fisiológico 0,9% 500ml',
    category: 'Soluções',
    quantity: 80,
    unit: 'Bolsa',
    location: 'CX G 02',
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
  },
];

const initialMovements: Movement[] = [
    { id: 'm1', itemId: '3', itemName: 'Paracetamol 500mg', type: 'entry', quantity: 500, date: new Date('2024-07-28').toISOString() },
    { id: 'm2', itemId: '5', itemName: 'Luva Cirúrgica Estéril Tam. 7,5', type: 'exit', quantity: 100, date: new Date('2024-07-28').toISOString() },
    { id: 'm3', itemId: '2', itemName: 'Gaze Estéril 7,5x7,5cm', type: 'entry', quantity: 200, date: new Date('2024-07-27').toISOString() },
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
    role: 'Admin',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1005/50/50',
  },
  {
    id: 'user-2',
    name: 'Carlos Pereira',
    email: 'carlos.p@example.com',
    role: 'User',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1011/50/50',
  },
  {
    id: 'user-3',
    name: 'Ana Souza',
    email: 'ana.s@example.com',
    role: 'User',
    status: 'Blocked',
    avatarUrl: 'https://picsum.photos/id/1027/50/50',
  },
   {
    id: 'user-4',
    name: 'Mariana Costa',
    email: 'mariana.c@example.com',
    role: 'User',
    status: 'Pending Approval',
    avatarUrl: 'https://picsum.photos/id/1028/50/50',
  },
   {
    id: 'user-5',
    name: 'Novo Usuário',
    email: 'lfcs@1080.com',
    role: 'User',
    status: 'Pending Approval',
    avatarUrl: 'https://picsum.photos/id/1029/50/50',
  },
];


type StoreState = {
    stockItems: StockItem[];
    movements: Movement[];
    categories: ManagementItem[];
    locations: ManagementItem[];
    units: ManagementItem[];
    users: User[];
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
    addUser: (user: Omit<User, 'id' | 'status' | 'role'> & {role?: 'Admin' | 'User', status?: 'Active' | 'Blocked' | 'Pending Approval'}) => void;
    updateUser: (user: User) => void;
    deleteUser: (id: string) => void;
    toggleUserStatus: (id: string) => void;
    approveUser: (id: string) => void;
    rejectUser: (id: string) => void;
};

const generateId = (prefix: string) => `${prefix}${new Date().getTime()}${Math.random()}`;

export const useStore = create<StoreState>()(
    (set) => ({
        stockItems: initialStockItems,
        movements: initialMovements,
        categories: initialCategories,
        locations: initialLocations,
        units: initialUnits,
        users: initialUsers,
        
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
            // Add to movements history
            const newMovement = { ...movement, id: generateId('mov'), date: new Date().toISOString() };
            state.movements.unshift(newMovement);

            // Update stock quantity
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

        addUser: (user) => set(produce((state: StoreState) => {
            const newUser: User = { 
                ...user, 
                id: generateId('user'), 
                status: user.status || 'Active',
                role: user.role || 'User',
                avatarUrl: user.avatarUrl || `https://picsum.photos/seed/${Math.random()}/50/50`
            };
            state.users.unshift(newUser);
        })),

        updateUser: (user) => set(produce((state: StoreState) => {
             const index = state.users.findIndex(u => u.id === user.id);
            if(index !== -1) {
                state.users[index] = user;
            }
        })),

        deleteUser: (id) => set(produce((state: StoreState) => {
            state.users = state.users.filter(u => u.id !== id);
        })),

        toggleUserStatus: (id) => set(produce((state: StoreState) => {
            const index = state.users.findIndex(u => u.id === id);
            if(index !== -1 && state.users[index].status !== 'Pending Approval') {
                state.users[index].status = state.users[index].status === 'Active' ? 'Blocked' : 'Active';
            }
        })),
        
        approveUser: (id: string) => set(produce((state: StoreState) => {
            const user = state.users.find(u => u.id === id);
            if (user && user.status === 'Pending Approval') {
                user.status = 'Active';
            }
        })),

        rejectUser: (id: string) => set(produce((state: StoreState) => {
            state.users = state.users.filter(u => u.id !== id);
        })),
    })
);
