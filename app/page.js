"use client";

import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm, notification } from 'antd';
import axios from 'axios';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [form] = Form.useForm();

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/student');
      console.log('Fetch students response:', res.data);
      const data = res.data.body?.data || res.data || [];
      console.log('Parsed data:', data);
      const mappedData = data.map(student => ({
        ...student,
        class: student.class_name || student.class,
      }));
      console.log('Mapped data:', mappedData);
      setStudents(mappedData);
    } catch (err) {
      console.log('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleAddStudent = async (values) => {
    try {
      const payload = {
        name: values.name,
        nis: values.nis,
        class_name: values.class,
        major: values.major,
      };
      console.log('Sending payload:', payload);
      const response = await axios.post('/api/student', payload);
      console.log('Add student response:', response.data);
      const newStudent = response.data.body?.data || response.data;
      if (newStudent) {
        setStudents(prev => [...prev, {
          ...newStudent,
          class: newStudent.class_name || newStudent.class,
        }]);
      }
      notification.success({
        message: 'Student Added',
        description: 'The student has been added successfully.',
      });
      setModalOpen(false);
      form.resetFields();
    } catch (err) {
      console.error('Failed to add student:', err.response ? err.response.data : err.message);
      message.error('Failed to add student: ' + (err.response ? err.response.data.message : err.message));
    }
  };

  const handleEditStudent = async (values) => {
    try {
      const updatedStudent = {
        ...editingStudent,
        name: values.name,
        nis: values.nis,
        class: values.class,
        major: values.major,
      };
      setStudents(prev => prev.map(student =>
        student.nis === editingStudent.nis ? updatedStudent : student
      ));
      notification.success({
        message: 'Student Updated',
        description: 'The student has been updated successfully.',
      });
      setModalOpen(false);
      setEditingStudent(null);
      form.resetFields();
    } catch (err) {
      console.error('Failed to update student:', err.message);
      message.error('Failed to update student: ' + err.message);
    }
  };

  const handleDeleteStudent = async (nis) => {
    try {
      setStudents(prev => prev.filter(student => student.nis !== nis));
      notification.success({
        message: 'Student Deleted',
        description: 'The student has been deleted successfully.',
      });
    } catch (err) {
      console.error('Failed to delete student:', err.message);
      message.error('Failed to delete student: ' + err.message);
    }
  };

  const handleEdit = (record) => {
    setEditingStudent(record);
    form.setFieldsValue({
      name: record.name,
      nis: record.nis,
      class: record.class,
      major: record.major,
    });
    setModalOpen(true);
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    { title: 'NIS (Student ID)', dataIndex: 'nis', key: 'nis' },
    {
      title: 'Class',
      dataIndex: 'class',
      key: 'class',
      sorter: (a, b) => a.class.localeCompare(b.class),
    },
    { title: 'Major', dataIndex: 'major', key: 'major' },
    {
      title: 'Actions',
      key: 'actions',
      render: (text, record) => (
        <>
          <Button type="link" onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Are you sure to delete this student?"
            onConfirm={() => handleDeleteStudent(record.nis)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const filteredStudents = students.filter(student =>
    (student.name && student.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (student.major && student.major.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={{ padding: 24 }}>
      <Button type="primary" onClick={() => setModalOpen(true)} style={{ marginBottom: 24 }}>
        Add Student
      </Button>

      <Input
        placeholder="Search..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300, marginLeft: 20 }}
      />

      <Table
        columns={columns}
        dataSource={filteredStudents}
        rowKey="nis"
        loading={loading}
        bordered
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: filteredStudents.length,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          },
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20', '50'],
        }}
      />

      <Modal
        title={editingStudent ? "Edit Student" : "Add Student"}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setEditingStudent(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={editingStudent ? handleEditStudent : handleAddStudent}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nis" label="NIS (Student ID)" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="class" label="Class" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="major" label="Major" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}