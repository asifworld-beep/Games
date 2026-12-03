import { Component } from 'react'

export default class ModalErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Unable to load the dialog.', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="modal-backdrop" role="presentation">
        <section className="glass-modal modal-load-error" role="dialog" aria-modal="true" aria-labelledby="modal-load-error">
          <h2 id="modal-load-error">{this.props.title}</h2>
          <p>{this.props.message}</p>
          <div className="modal-load-actions">
            <button type="button" className="secondary-button" onClick={this.props.onClose}>{this.props.closeLabel}</button>
            <button type="button" className="primary-button" onClick={() => window.location.reload()}>{this.props.reloadLabel}</button>
          </div>
        </section>
      </div>
    )
  }
}
