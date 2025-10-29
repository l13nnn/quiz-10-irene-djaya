import { NextResponse } from 'next/server';
import axios from 'axios';

const API_BASE_URL = 'https://course.summitglobal.id/students';

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const response = await axios.put(`${API_BASE_URL}/${id}`, body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error updating student:', error);
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const response = await axios.delete(`${API_BASE_URL}/${id}`);
    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error deleting student:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}