import React, { useState } from 'react'
import { FormButton, Text } from '../../components/GlobalStyles/PageStyles'
import { getAge } from '../../utils/utilFunctions'
import { useNavigate } from 'react-router-dom'
import { Layout } from './CommonStyles'
import { useMutation } from '@apollo/client'
import { ADD_BOOKING } from '../../graphql/mutations/bookingMutation'
import { toast } from 'react-toastify'
import Loader from "../../components/Loaders/Loader"
import StripeCheckout from 'react-stripe-checkout';
import { MAKE_PAYMENT } from '../../graphql/mutations/paymentMutation'
import { CURRENCY, STRIPE_PK, getTotals } from '../../utils/payment'

const PaymentScreen = (props) => {
    const { user, room, booking, bookingExists } = props
    const navigate = useNavigate()
    const [addBooking] = useMutation(ADD_BOOKING)
    const [payAmount] = useMutation(MAKE_PAYMENT)

    const [loading, setLoading] = useState(false)
    // Kept so that retrying after a declined card pays this booking instead of creating another.
    const [savedId, setSavedId] = useState(booking.id)
    const totals = getTotals(booking, bookingExists)

    const showError = (err) => {
        setLoading(false)
        toast.error(err.message, {
            autoClose: 5500,
            pauseOnHover: true
        })
    }

    const saveBooking = async () => {
        if (savedId) return savedId
        const res = await addBooking({
            variables: {
                from: booking.from,
                to: booking.to,
                roomNumbers: booking.roomNumbers,
                bookedBy: booking.bookedBy,
                paid: false,
                amount: totals.total,
                people: booking.people,
                room: booking.room,
                hotel: booking.hotel
            }
        })
        setSavedId(res.data.addBooking.id)
        return res.data.addBooking.id
    }

    const showConfirmation = (id, paid) => {
        navigate(`/payment/${room.hotel.id}/${room.id}/3`, {
            state: { ...booking, id, paid, amount: totals.total }
        })
    }

    const handleBook = async () => {
        setLoading(true)
        if (bookingExists) {
            navigate(`/bookings`)
            return
        }
        try {
            showConfirmation(await saveBooking(), false)
        } catch (err) {
            showError(err)
        }
    }

    const onToken = async (token) => {
        setLoading(true)
        try {
            const id = await saveBooking()
            await payAmount({
                variables: {
                    tokenId: token.id,
                    bookingId: id,
                    // A saved booking holds the whole user, a new one only the ID.
                    bookedBy: booking.bookedBy.id || booking.bookedBy
                }
            })
            showConfirmation(id, true)
        } catch (err) {
            showError(err)
        }
    }


    return (
        <>
            <Layout>
                {!loading ? (
                    <>
                        <div className="section">
                            <Text>Customer Info</Text>
                            <Text className="small">
                                Name: <span>{user.name}</span>
                            </Text>
                            <Text className="small">
                                Email: <span>{user.email}</span>
                            </Text>
                            <Text className="small">
                                Age: <span>{getAge(user.dob)}</span>
                            </Text>
                            <Text className="small">
                                Total: <span>{booking.people.adults + booking.people.children}</span>
                            </Text>
                            <Text style={{ marginTop: '20px' }}>Booking Info</Text>
                            <Text className="small">
                                Hotel: <span>{room.hotel.name}</span>
                            </Text>
                            <Text className="small">
                                Room: <span>{room.name}</span>
                            </Text>
                            <Text className="small" style={{ margin: '-10px 0 10px 0' }}>
                                Room Number(s):
                                {booking.roomNumbers.map(r =>
                                    (<span className="highlight" style={{ margin: '4px 2px' }}>{r}</span>)
                                )}
                            </Text>
                            <Text className="small">
                                Price (Each room): <span>Rs. {room.price}</span>
                            </Text>
                            <Text className="small">
                                Total Cost: <span>Rs. {totals.rooms}</span>
                            </Text>
                        </div>
                        <div className="section">
                            <Text>Payment Info</Text>
                            <Text className="small">
                                Room(s) Cost: <span>Rs. {totals.rooms}</span>
                            </Text>
                            <Text className="small">
                                Tax: <span>Rs. {totals.tax}</span>
                            </Text>
                            <Text className="small">
                                Total Cost: 
                                <span>Rs. {totals.total}</span>
                            </Text>
                            <StripeCheckout
                                token={onToken}
                                stripeKey={STRIPE_PK}
                                name=""
                                currency={CURRENCY}
                                amount={totals.total * 100}
                            />
                            <Text className="small" style={{ marginTop: '16px', color: 'grey' }}>
                                *You can also pay later
                            </Text>
                        </div>
                    </>
                ) : <Loader />}

            </Layout>
            <Layout className="buttons">
                <FormButton onClick={() => navigate(`/payment/${room.hotel.id}/${room.id}/1`, { state: booking })}>
                    Go Back
                </FormButton>
                <FormButton onClick={() => handleBook()} disabled={loading}>
                    Pay Later
                </FormButton>
            </Layout>
        </>
    )
}

export default PaymentScreen
