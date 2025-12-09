import React, { useEffect, useState } from "react";
import { Card, Table, Spin, message, Button, Tag } from "antd";
import { ReloadOutlined, BarChartOutlined } from "@ant-design/icons";
import InscricaoDAO from "../../objetos/dao/InscricaoDAO.mjs";

export default function RelatorioInscricoes() {
  const [loading, setLoading] = useState(false);
  const [dados, setDados] = useState([]);
  const [estatisticas, setEstatisticas] = useState({
    totalInscricoes: 0,
    totalCursos: 0,
    mediaInscricoesPorCurso: 0,
  });
  const inscricaoDAO = new InscricaoDAO();

  useEffect(() => {
    carregarRelatorio();
  }, []);

  async function carregarRelatorio() {
    setLoading(true);
    try {
      const relatorio = await inscricaoDAO.gerarRelatorio();
      setDados(relatorio);

      const totalInscricoes = relatorio.reduce(
        (acc, item) => acc + item.total_inscricoes,
        0
      );
      const totalCursos = relatorio.length;
      const mediaInscricoesPorCurso =
        totalCursos > 0 ? (totalInscricoes / totalCursos).toFixed(2) : 0;

      setEstatisticas({
        totalInscricoes,
        totalCursos,
        mediaInscricoesPorCurso,
      });
    } catch (error) {
      console.error("Erro ao carregar relatório:", error);
      message.error("Erro ao carregar relatório!");
    } finally {
      setLoading(false);
    }
  }

  const colunasAlunos = [
    {
      title: "Aluno",
      dataIndex: "nome",
      key: "nome",
    },
    {
      title: "Matrícula",
      dataIndex: "matricula",
      key: "matricula",
    },
    {
      title: "Data Inscrição",
      dataIndex: "data_inscricao",
      key: "data_inscricao",
      render: (data) => new Date(data).toLocaleDateString("pt-BR"),
    },
  ];

  const colunasCursos = [
    {
      title: "Curso",
      dataIndex: "curso_titulo",
      key: "curso_titulo",
      render: (titulo, record) => (
        <div>
          <strong>{titulo}</strong>
          <br />
          <small style={{ color: "#666" }}>
            Instrutor: {record.instrutor_nome}
          </small>
        </div>
      ),
    },
    {
      title: "Total de Inscrições",
      dataIndex: "total_inscricoes",
      key: "total_inscricoes",
      align: "center",
      render: (total) => <Tag color="blue">{total}</Tag>,
      sorter: (a, b) => a.total_inscricoes - b.total_inscricoes,
    },
  ];

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "24px auto",
        background: "#fff",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2>
          <BarChartOutlined style={{ marginRight: 8 }} />
          Relatório de Inscrições por Curso e Instrutor
        </h2>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          onClick={carregarRelatorio}
          loading={loading}
        >
          Atualizar
        </Button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <Card>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: "bold", color: "#1890ff" }}>
              {estatisticas.totalInscricoes}
            </div>
            <div style={{ color: "#666" }}>Total de Inscrições</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: "bold", color: "#52c41a" }}>
              {estatisticas.totalCursos}
            </div>
            <div style={{ color: "#666" }}>Cursos com Inscrições</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: "bold", color: "#faad14" }}>
              {estatisticas.mediaInscricoesPorCurso}
            </div>
            <div style={{ color: "#666" }}>Média por Curso</div>
          </div>
        </Card>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          dataSource={dados}
          columns={colunasCursos}
          rowKey="curso_id"
          pagination={{ pageSize: 10 }}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ padding: "16px", background: "#fafafa" }}>
                <h4>Alunos Inscritos:</h4>
                {record.alunos.length > 0 ? (
                  <Table
                    dataSource={record.alunos}
                    columns={colunasAlunos}
                    rowKey="matricula"
                    pagination={false}
                    size="small"
                  />
                ) : (
                  <p>Nenhum aluno inscrito</p>
                )}
              </div>
            ),
            rowExpandable: (record) => record.alunos.length > 0,
          }}
        />
      )}

      {!loading && dados.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#999" }}>
          <p>Nenhuma inscrição encontrada.</p>
          <p>Cadastre alunos e cursos, depois realize inscrições para visualizar o relatório.</p>
        </div>
      )}
    </div>
  );
}
