import { Component } from "react";

export default class ErrorBoundary extends Component {
    constructor (props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError () {
        return { hasError: true }
    }

    componentDidCatch (error, info) {
        console.error('caught by error boundary: ', error, info)
    }

    render () {
        if (this.state.hasError) {
            return (
                <div style={{padding: '2rem', textAlign: 'center' }}>
                    <p>something went wrong. check inspect/console for error</p>
                    <button onClick={() => window.location.reload()}>refresh</button>
                </div>
            )
        }
        return this.props.children
    }
}