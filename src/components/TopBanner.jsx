import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function TopBanner () {
  const [isOpen, setIsOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const { isLoggedIn, signOut, signIn, editMode, toggleEditMode } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleLogin (e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await signIn(email, password)
    if (error) setError(error.message)
    setSubmitting(false)
  }

  return (
    <div className='top-banner'>
      <span className='logo'>★</span>
      <div className='banner-right'>
        <div className={`auth-menu ${authOpen ? 'open' : ''}`}>
          {isLoggedIn ? (
            <>
            <button className='edit-mode-button' onClick={toggleEditMode}>
              {editMode ? 'done editing' : 'edit'}
            </button>
            <button className='logout-button' onClick={signOut}>
              log out
            </button>
            </>
          ) : (
            <>
              <button className='auth-button' onClick={() => setAuthOpen(!authOpen)}>
                &#9881;
              </button>
              <div className='auth-content'>
                <form onSubmit={handleLogin}>
                  <input
                    type='email'
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder='email'
                    required
                  />
                  <input
                    type='password'
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder='password'
                    required
                  />
                  {error && <p style={{ color: 'red' }}>{error}</p>}
                  <button
                    className='login-submit'
                    type='submit'
                    disabled={submitting}
                  >
                    {submitting ? '...' : 'login'}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
        <div className={`socials-menu ${isOpen ? 'open' : ''}`}>
          <button id='socials-button' onClick={() => setIsOpen(!isOpen)}>
            ≡
          </button>
          <div className='socials-content'>
            find me on:
            <a href='https://www.vinted.co.uk/member/293648046'>vinted uk</a>
            <a href='https://www.instagram.com/thewooverse'>bst insta</a>
          </div>
        </div>
      </div>
    </div>
  )
}
