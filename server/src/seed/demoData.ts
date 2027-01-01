import type { IUser } from '../models'

interface DemoHotel {
    name: string
    location: string
    /** A drawing that the client serves from its public folder. */
    image: string
    description: string
    manager: Pick<IUser, 'name' | 'username'>
    rooms: { name: string; description: string; occupancy: number; price: number; count: number; others: string[] }[]
}

// A manager can only have one hotel, so each hotel has its own.
export const demoHotels: DemoHotel[] = [
    {
        name: 'Margalla View Hotel',
        location: 'Islamabad',
        image: '/demo/islamabad.svg',
        description: 'A quiet hotel near the Margalla Hills with mountain views, free parking and a rooftop restaurant.',
        manager: { name: 'Ayesha Demo', username: 'demo_ayesha' },
        rooms: [
            { name: 'Standard Room', description: 'A comfortable room with a double bed and a work desk.', occupancy: 2, price: 8500, count: 4, others: ['Wi-Fi', 'AC', 'TV'] },
            { name: 'Family Suite', description: 'Two bedrooms, a lounge and a balcony facing the hills.', occupancy: 5, price: 18000, count: 2, others: ['Wi-Fi', 'AC', 'TV', 'Balcony', 'Breakfast'] }
        ]
    },
    {
        name: 'Old City Residency',
        location: 'Lahore',
        image: '/demo/lahore.svg',
        description: 'A restored townhouse a short walk from the old city, with a courtyard cafe and local breakfast.',
        manager: { name: 'Bilal Demo', username: 'demo_bilal' },
        rooms: [
            { name: 'Courtyard Room', description: 'A ground floor room that opens onto the courtyard.', occupancy: 2, price: 7000, count: 5, others: ['Wi-Fi', 'AC', 'Breakfast'] },
            { name: 'Deluxe Room', description: 'A large room with a king bed and a sitting area.', occupancy: 3, price: 11500, count: 3, others: ['Wi-Fi', 'AC', 'TV', 'Breakfast'] }
        ]
    },
    {
        name: 'Sea Breeze Hotel',
        location: 'Karachi',
        image: '/demo/karachi.svg',
        description: 'A modern hotel near the beach with an outdoor pool, a gym and an airport shuttle.',
        manager: { name: 'Sana Demo', username: 'demo_sana' },
        rooms: [
            { name: 'City Room', description: 'A bright room with twin beds on the city side.', occupancy: 2, price: 9500, count: 6, others: ['Wi-Fi', 'AC', 'TV', 'Pool'] },
            { name: 'Sea View Suite', description: 'A corner suite with a lounge and wide sea views.', occupancy: 4, price: 22000, count: 2, others: ['Wi-Fi', 'AC', 'TV', 'Pool', 'Sea view'] }
        ]
    },
    {
        name: 'Hunza Valley Lodge',
        location: 'Hunza',
        image: '/demo/hunza.svg',
        description: 'A wooden lodge above the valley with home-cooked meals, a garden and guided day walks.',
        manager: { name: 'Karim Demo', username: 'demo_karim' },
        rooms: [
            { name: 'Valley Room', description: 'A warm room with a window seat over the valley.', occupancy: 2, price: 10000, count: 4, others: ['Wi-Fi', 'Heater', 'Breakfast'] },
            { name: 'Mountain Cabin', description: 'A private cabin with a terrace, for small groups.', occupancy: 6, price: 24000, count: 1, others: ['Heater', 'Breakfast', 'Terrace'] }
        ]
    }
]

export const demoGuest = { name: 'Guest Demo', username: 'demo_guest' }
