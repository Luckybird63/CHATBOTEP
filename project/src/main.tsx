import React from "react"
import ReactDOM from "react-dom/client"
import { NhostProvider } from '@nhost/react'
import { ApolloProvider } from '@apollo/client'
import App from "./App"
import "./index.css"
import nhost from './nhost'
import client from './apolloClient'

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <NhostProvider nhost={nhost}>
      <ApolloProvider client={client}>
        <App />
      </ApolloProvider>
    </NhostProvider>
  </React.StrictMode>
)