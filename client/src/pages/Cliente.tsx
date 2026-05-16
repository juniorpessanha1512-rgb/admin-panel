import { useEffect, useRef } from 'react';
import { trpc } from '@/lib/trpc';

export default function Cliente() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { data, isLoading } = trpc.cliente.getHtml.useQuery();

  useEffect(() => {
    if (!data?.html || !containerRef.current) return;

    console.log('[CLIENTE] Recebido HTML, injetando no DOM');
    
    // Limpar container anterior
    containerRef.current.innerHTML = '';

    // Criar um wrapper div
    const wrapper = document.createElement('div');
    wrapper.style.width = '100%';
    wrapper.style.minHeight = '100vh';
    wrapper.style.margin = '0';
    wrapper.style.padding = '0';

    // Injetar HTML
    wrapper.innerHTML = data.html;
    containerRef.current.appendChild(wrapper);

    // Aguardar um pouco para o DOM estar pronto
    setTimeout(() => {
      console.log('[CLIENTE] DOM injetado, carregando Socket.IO e cliente-bridge');
      
      // Carregar Socket.IO
      if (typeof (window as any).io === 'undefined') {
        const socketScript = document.createElement('script');
        socketScript.src = '/socket.io/socket.io.js';
        socketScript.onload = () => {
          console.log('[CLIENTE] Socket.IO carregado');
          loadClientBridge();
        };
        socketScript.onerror = () => {
          console.error('[CLIENTE] Erro ao carregar Socket.IO');
        };
        document.head.appendChild(socketScript);
      } else {
        console.log('[CLIENTE] Socket.IO já carregado');
        loadClientBridge();
      }
    }, 100);

    function loadClientBridge() {
      // Carregar cliente-bridge.js
      const bridgeScript = document.createElement('script');
      bridgeScript.src = '/cliente-bridge.js';
      bridgeScript.onload = () => {
        console.log('[CLIENTE] cliente-bridge.js carregado e executado');
      };
      bridgeScript.onerror = () => {
        console.error('[CLIENTE] Erro ao carregar cliente-bridge.js');
      };
      document.head.appendChild(bridgeScript);
    }

  }, [data?.html]);

  if (isLoading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Carregando cliente...</p>
      </div>
    );
  }

  if (data?.error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
        <p>Erro ao carregar cliente</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', minHeight: '100vh', margin: 0, padding: 0 }}
    />
  );
}
